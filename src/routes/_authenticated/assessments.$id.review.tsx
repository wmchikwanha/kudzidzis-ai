import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { StepIndicator } from "@/components/StepIndicator";
import { zimcheGaps } from "@/lib/zimcheMapping";
import {
  APPROVED_ATTRIBUTE_SOURCE_AVAILABLE,
  APPROVED_ATTRIBUTE_SOURCE_WHERE,
  formalClearanceGaps,
  pilotExportGaps,
} from "@/lib/zimcheSource";
import { parseZnqfLevel, znqfGaps, ZNQF_LEVELS } from "@/lib/standardsMapping";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { stripReplacementMarker, type VariantKind } from "@/lib/aiProvider";
import { scanText } from "@/lib/anonymise";
import { assessmentText } from "@/lib/pendingText";
import { LegacyNote } from "@/components/LegacyNote";
import { subjectLabel } from "@/lib/subjectAreas";

const LABEL: Record<VariantKind, string> = {
  ai_assisted: "AI-Assisted",
  ai_limited: "AI-Limited",
  ai_resistant: "AI-Resistant",
};

export const Route = createFileRoute("/_authenticated/assessments/$id/review")({
  head: () => ({
    meta: [
      { title: "QA review — KudzidzisAI" },
      {
        name: "description",
        content:
          "Side-by-side QA review of the original exam question, the three AI-era variants, and export readiness.",
      },
      { property: "og:title", content: "QA review — KudzidzisAI" },
      {
        property: "og:description",
        content: "Compare original and redesigned assessments and confirm export readiness.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReviewPage,
});

function ReviewPage() {
  const { id } = Route.useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["qa-review", id],
    queryFn: async () => {
      const [a, r, l] = await Promise.all([
        supabase.from("assessments").select("*").eq("id", id).single(),
        supabase.from("redesigns").select("*").eq("assessment_id", id).is("superseded_at", null).order("variant"),
        supabase
          .from("governance_logs")
          .select("id, document_hash, created_at, log_json, validation_status")
          .eq("assessment_id", id)
          .is("superseded_at", null)
          .order("created_at", { ascending: false }),
      ]);
      if (a.error) throw a.error;
      if (r.error) throw r.error;
      if (l.error) throw l.error;
      return { assessment: a.data, redesigns: r.data ?? [], logs: l.data ?? [] };
    },
  });

  if (isLoading || !data)
    return (
      <AppShell>
        <div className="text-sm text-muted-foreground">Loading review…</div>
      </AppShell>
    );

  const flags = scanText(assessmentText(data.assessment));
  const log = data.logs[0];
  const reference = (log?.log_json as { standards_reference?: unknown } | undefined)?.standards_reference;
  const pilotGaps = pilotExportGaps(reference);
  const formalGaps = formalClearanceGaps(reference);
  const zGaps = zimcheGaps(
    (log?.log_json as { sections?: { zimcheMapping?: string } } | undefined)?.sections?.zimcheMapping,
  );
  const znqf = parseZnqfLevel(data.assessment.level);
  const nGaps = znqfGaps(
    (log?.log_json as { sections?: { zimcheMapping?: string } } | undefined)?.sections?.zimcheMapping,
    znqf,
  );
  const lowScore = data.redesigns.find((r) => (r.alignment_score ?? 0) < 50);

  const checks = [
    {
      label: "Privacy gate clear",
      ok: flags.length === 0,
      detail:
        flags.length === 0
          ? "No student identifiers detected in the source text."
          : `${flags.length} identifier(s) still present — send back to the lecturer.`,
    },
    {
      label: "All three variants generated",
      ok: data.redesigns.length === 3,
      detail: `${data.redesigns.length} of 3 variants on record.`,
    },
    {
      label: "Workforce alignment scored",
      ok: data.redesigns.length > 0 && !lowScore,
      detail: lowScore
        ? `${LABEL[lowScore.variant as VariantKind]} scores ${lowScore.alignment_score}/100 — review the rationale before release.`
        : "Every variant carries a score and written rationale.",
    },
    {
      label: "Governance log filed",
      ok: Boolean(log),
      detail: log
        ? `Hash ${String(log.document_hash).slice(0, 12)}…`
        : "No governance log generated yet.",
    },
    {
      label: "Pilot capability evidence mapped",
      ok: Boolean(log) && zGaps.length === 0,
      detail: !log
        ? "Generate the governance log to check section 7."
        : zGaps.length === 0
          ? "Section 7 links the pilot capabilities to assessment evidence; this does not verify an official attribute list."
          : `Gaps: ${zGaps.join(" ")} Regenerate the log or complete section 7 before release.`,
    },
    {
      label: "Section 7 uses the current source reference",
      ok: Boolean(log) && pilotGaps.length === 0,
      detail: !log
        ? "Generate the governance log to check the source reference."
        : pilotGaps.length === 0
          ? "Section 7 was written against the reviewed ZIMCHE QA source."
          : `${pilotGaps.join(" ")} Regenerate the log before export.`,
    },
    {
      label: "AI outputs validated",
      ok: Boolean(log) && log?.validation_status === "valid" && data.redesigns.length === 3 && data.redesigns.every((r) => r.validation_status === "valid"),
      detail: "Every variant and the current governance log must pass output validation; legacy, unvalidated and invalid outputs cannot clear QA.",
    },
    {
      label: `ZNQF Level ${znqf} stated in section 7`,
      ok: Boolean(log) && nGaps.length === 0,
      detail: !log
        ? "Generate the governance log to check the ZNQF level."
        : nGaps.length === 0
          ? `Section 7 maps attributes at ZNQF Level ${znqf} (${ZNQF_LEVELS[znqf].qualification}). Verification pending.`
          : `${nGaps.join(" ")} Regenerate the log before release.`,
    },
  ];

  const ready = checks.every((c) => c.ok);
  const formalReady = ready && formalGaps.length === 0;

  return (
    <AppShell>
      <StepIndicator current="review" />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Quality assurance review
          </div>
          <h1
            className="text-3xl text-primary"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
          >
            {data.assessment.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data.assessment.course_code ? data.assessment.course_code + " · " : ""}
            {subjectLabel(data.assessment.subject_area)}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/assessments/$id/log" params={{ id }}>
            <Button variant="outline">Governance log</Button>
          </Link>
          {ready ? (
            <Link to="/assessments/$id/export" params={{ id }}>
              <Button>Export · pilot</Button>
            </Link>
          ) : (
            <Button disabled>Export blocked</Button>
          )}
        </div>
      </div>

      <Card
        className={`mb-6 p-5 ${ready ? "border-primary/40 bg-primary/5" : "border-accent/40 bg-accent/5"}`}
      >
        <div className="flex items-center gap-3">
          <Badge variant={ready ? "default" : "secondary"}>
            {ready ? "Ready for export" : "Not ready"}
          </Badge>
          <span className="text-sm text-muted-foreground">
            {ready
              ? "All pilot checks pass. Export is available as a pilot record; formal clearance is a separate step."
              : "One or more readiness checks fail. Resolve them before export."}
          </span>
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {checks.map((c) => (
            <li key={c.label} className="flex items-start gap-2 text-sm">
              <span
                aria-hidden
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  c.ok ? "bg-primary/15 text-primary" : "bg-accent text-accent-foreground"
                }`}
              >
                {c.ok ? "✓" : "!"}
              </span>
              <span>
                <span className="font-medium text-foreground">{c.label}</span>
                <span className="block text-xs text-muted-foreground">{c.detail}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-border pt-3 text-xs">
          <div className="font-medium text-foreground">
            {formalReady ? "Formal clearance: available" : "Formal clearance: unavailable"}
          </div>
          <p className="mt-1 text-muted-foreground">
            {formalGaps.join(" ")}
            {!APPROVED_ATTRIBUTE_SOURCE_AVAILABLE && ` ${APPROVED_ATTRIBUTE_SOURCE_WHERE}`}
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Question (redacted copy as stored)
          </div>
          <pre className="mt-3 max-h-[520px] overflow-auto whitespace-pre-wrap rounded-md border border-border bg-muted/30 p-4 font-mono text-xs leading-6">
{assessmentText(data.assessment)}
          </pre>
        </Card>

        <div className="space-y-4">
          {data.redesigns.length === 0 && (
            <Card className="p-5 text-sm text-muted-foreground">
              No variants have been generated for this assessment yet.
            </Card>
          )}
          {data.redesigns.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-[0.16em] text-accent">
                  {LABEL[r.variant as VariantKind]}
                </div>
                <Badge variant="secondary">{r.alignment_score}/100</Badge>
              </div>
              <LegacyNote status={r.validation_status} />
              <p className="mt-2 text-xs text-muted-foreground">{r.alignment_rationale}</p>
              <div className="prose prose-sm mt-3 max-h-72 max-w-none overflow-auto prose-headings:font-semibold prose-headings:text-primary">
                <ReactMarkdown>{stripReplacementMarker(r.content_markdown)}</ReactMarkdown>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
