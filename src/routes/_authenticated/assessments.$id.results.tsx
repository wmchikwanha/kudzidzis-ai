import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadialGauge } from "@/components/RadialGauge";
import {
  generateAssessmentVariants,
  extractReplacements,
  stripReplacementMarker,
  type VariantKind,
} from "@/lib/aiProvider";
import { StepIndicator } from "@/components/StepIndicator";
import { JudgementTrailPack } from "@/components/JudgementTrailPack";
import { LegacyNote } from "@/components/LegacyNote";
import { toast } from "sonner";
import { assessmentText } from "@/lib/pendingText";

const LABEL: Record<VariantKind, string> = {
  ai_assisted: "AI-Assisted",
  ai_limited: "AI-Limited",
  ai_resistant: "AI-Resistant",
};

export const Route = createFileRoute("/_authenticated/assessments/$id/results")({
  head: () => ({ meta: [{ title: "Results — KudzidzisAI" }] }),
  component: Results,
});

function Results() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [regenerating, setRegenerating] = useState<VariantKind | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["assessment-with-redesigns", id],
    queryFn: async () => {
      const [a, r] = await Promise.all([
        supabase.from("assessments").select("*").eq("id", id).single(),
        supabase.from("redesigns").select("*").eq("assessment_id", id).order("variant"),
      ]);
      if (a.error) throw a.error;
      if (r.error) throw r.error;
      return { assessment: a.data, redesigns: r.data };
    },
  });

  async function regenerate(v: VariantKind) {
    if (!data) return;
    setRegenerating(v);
    const [fresh] = await generateAssessmentVariants({
      originalText: assessmentText(data.assessment),
      subjectArea: data.assessment.subject_area,
      courseCode: data.assessment.course_code ?? undefined,
      title: data.assessment.title,
    }).then((all) => all.filter((x) => x.variant === v));
    if (!fresh) {
      setRegenerating(null);
      return toast.error("Could not regenerate");
    }
    await supabase.from("redesigns").delete().eq("assessment_id", id).eq("variant", v);
    await supabase.from("redesigns").insert({
      assessment_id: id,
      variant: v,
      content_markdown: fresh.content_markdown,
      alignment_score: fresh.alignment_score,
      alignment_rationale: fresh.alignment_rationale,
      model_used: fresh.model_used,
      generation_ms: fresh.generation_ms,
      prompt_version: fresh.prompt_version ?? null,
      scoring_version: fresh.scoring_version ?? null,
      validation_status: fresh.validation_status ?? "unvalidated",
      validation_errors: (fresh.validation_errors ?? []) as any,
    });
    await qc.invalidateQueries({ queryKey: ["assessment-with-redesigns", id] });
    setRegenerating(null);
    toast.success(`${LABEL[v]} regenerated`);
  }

  if (isLoading || !data) return <AppShell><div className="text-sm text-muted-foreground">Loading…</div></AppShell>;

  return (
    <AppShell>
      <StepIndicator current="judge" />
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Results</div>
          <h1 className="text-3xl text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
            {data.assessment.title}
          </h1>
        </div>
        <div className="flex gap-2">
          <Link to="/assessments/$id/review" params={{ id }}>
            <Button variant="outline">QA review</Button>
          </Link>
          <Link to="/assessments/$id/log" params={{ id }}>
            <Button variant="outline">Governance Log →</Button>
          </Link>
          <Link to="/assessments/$id/export" params={{ id }}>
            <Button variant="outline">WhatsApp export</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {data.redesigns.map((r) => {
          const replacements = extractReplacements(r.content_markdown);
          const body = stripReplacementMarker(r.content_markdown);
          return (
          <Card key={r.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-accent">{LABEL[r.variant]}</div>
                <RadialGauge value={r.alignment_score} />
              </div>
            </div>
            <LegacyNote status={r.validation_status} />
            <p className="mt-3 text-xs text-muted-foreground">{r.alignment_rationale}</p>

            {replacements.length > 0 && (
              <div className="mt-3 rounded-md border border-accent/30 bg-accent/5 px-3 py-2">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" /> Localised · {replacements.length}
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-foreground">
                  {replacements.slice(0, 4).map((rep, i) => (
                    <li key={i}>
                      <span className="text-muted-foreground">{rep.from}</span> → <span className="font-medium">{rep.to}</span>
                    </li>
                  ))}
                  {replacements.length > 4 && (
                    <li className="text-muted-foreground">+{replacements.length - 4} more…</li>
                  )}
                </ul>
              </div>
            )}

            <JudgementTrailPack variant={r.variant} assessmentTitle={data.assessment.title} />

            <div className={`mt-4 overflow-hidden text-sm prose-sm ${expanded[r.id] ? "" : "max-h-40"}`}>
              <div className="prose prose-sm max-w-none prose-headings:font-semibold prose-headings:text-primary">
                <ReactMarkdown>{body}</ReactMarkdown>
              </div>
            </div>

            <button
              className="mt-2 self-start text-xs text-primary hover:underline"
              onClick={() => setExpanded((s) => ({ ...s, [r.id]: !s[r.id] }))}
            >
              {expanded[r.id] ? "Collapse" : "Expand"}
            </button>

            <div className="mt-auto flex gap-2 pt-4">
              <Button
                size="sm"
                variant="outline"
                disabled={regenerating === r.variant}
                onClick={() => regenerate(r.variant)}
              >
                {regenerating === r.variant ? "Regenerating…" : "Regenerate"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard.writeText(body);
                  toast.success("Copied");
                }}
              >
                Copy
              </Button>
            </div>
          </Card>
          );
        })}
      </div>
    </AppShell>
  );
}