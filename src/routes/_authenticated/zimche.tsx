import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ZIMCHE_ATTRIBUTES, coveredAttributes } from "@/lib/zimcheMapping";
import { standardsTable, ZNQF_LEVELS, DEFAULT_ZNQF_LEVEL, type ZnqfLevel } from "@/lib/standardsMapping";
import { APPROVED_ATTRIBUTE_SOURCE_WHERE, ZIMCHE_SOURCE, ZIMCHE_QA_STANDARDS } from "@/lib/zimcheSource";

export const Route = createFileRoute("/_authenticated/zimche")({
  head: () => ({
    meta: [
      { title: "ZIMCHE gap tracker — KudzidzisAI" },
      { name: "description", content: "Official ZIMCHE QA references and separately labelled pilot capability coverage across your assessments." },
      { property: "og:title", content: "ZIMCHE gap tracker — KudzidzisAI" },
      { property: "og:description", content: "Source-aware ZIMCHE references, pilot capability gaps and formal clearance status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ZimcheTracker,
});

function ZimcheTracker() {
  const [level, setLevel] = useState<ZnqfLevel>(DEFAULT_ZNQF_LEVEL);
  const { data, isLoading, error } = useQuery({
    queryKey: ["zimche-tracker", ZIMCHE_SOURCE.version],
    queryFn: async () => {
      const [assessments, logs] = await Promise.all([supabase.from("assessments").select("id, title, course_code"), supabase
        .from("governance_logs")
        .select("assessment_id, created_at, log_json, validation_status")
        .is("superseded_at", null)
        .order("created_at", { ascending: false })]);
      if (assessments.error) throw assessments.error;
      if (logs.error) throw logs.error;
      return (assessments.data ?? []).map((a) => {
        const log = logs.data?.find((l) => l.assessment_id === a.id);
        const json = log?.log_json as { sections?: { zimcheMapping?: string }; standards_reference?: { version?: string } } | null;
        const current = json?.standards_reference?.version === ZIMCHE_SOURCE.version && log?.validation_status === "valid";
        return { id: a.id, title: a.title, course: a.course_code ?? "", current, hasLog: Boolean(log),
          covered: coveredAttributes(current ? json?.sections?.zimcheMapping : "") };
      });
    },
  });

  const rows = data ?? [];
  const total = rows.length;

  return (
    <AppShell>
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Quality assurance</div>
        <h1 className="text-3xl text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
          ZIMCHE gap tracker
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Official QA standards and pilot capability coverage. Coverage is evidence mapping, not ZIMCHE accreditation.
        </p>
      </div>

      <section className="mb-6 border-l-4 border-accent bg-accent/5 p-5">
        <h2 className="font-semibold">Official graduate-attribute list: not verified</h2>
        <p className="mt-2 text-sm text-muted-foreground">{ZIMCHE_SOURCE.limitation}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          No approved institution/programme attribute document is held, so formal clearance is unavailable in this tool.
          Pilot records can still be generated, filed and exported — they are labelled as pilot evidence, not accreditation.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{APPROVED_ATTRIBUTE_SOURCE_WHERE}</p>
        <a className="mt-2 inline-block text-sm text-primary underline" href={ZIMCHE_SOURCE.url} target="_blank" rel="noreferrer">Official ZIMCHE QA standards · {ZIMCHE_SOURCE.edition}</a>
        <p className="mt-1 text-xs text-muted-foreground">Reviewed {ZIMCHE_SOURCE.checkedOn}. Pages {ZIMCHE_SOURCE.pages}. The index and body contain numbering differences; section names and pages are the reference.</p>
      </section>

      <section className="mb-8 border-b border-border pb-6">
        <h2 className="text-lg font-semibold text-primary">Official ZIMCHE list: 17 institutional QA standards</h2>
        <p className="mt-1 text-sm text-muted-foreground">Exact index from pages 1–2. These are institutional standards, not graduate attributes; assessment coverage does not establish institutional compliance.</p>
        <ol className="mt-4 grid list-inside list-decimal gap-2 text-sm md:grid-cols-2">
          {ZIMCHE_QA_STANDARDS.map((s, i) => <li key={s} value={i + 1}>{s}</li>)}
        </ol>
      </section>

      <section className="mb-6 overflow-x-auto border-b border-border pb-6">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
            Pilot capabilities × ZNQF mapping
          </h2>
          <span className="text-xs text-muted-foreground">
            Level {level} ({ZNQF_LEVELS[level].qualification}) · level descriptions awaiting official verification.
          </span>
          <Select value={String(level)} onValueChange={(v) => setLevel(Number(v) as ZnqfLevel)}>
            <SelectTrigger className="w-56" aria-label="ZNQF level"><SelectValue /></SelectTrigger>
            <SelectContent>{Object.entries(ZNQF_LEVELS).map(([n, l]) => <SelectItem key={n} value={n}>Level {n} · {l.qualification}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="py-2 pr-3">Pilot capability</th>
              <th className="py-2 pr-3">ZNQF expectation</th>
              <th className="py-2 pr-3">Evidence in the assessment</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {standardsTable(level).map((r) => (
              <tr key={r.attributeId} className="border-t border-border align-top">
                <td className="py-2 pr-3 font-medium">
                  {r.attribute} {r.core && <Badge variant="secondary" className="ml-1">Pilot core</Badge>}
                </td>
                <td className="py-2 pr-3 text-muted-foreground">{r.expectation}</td>
                <td className="py-2 pr-3 text-muted-foreground">{r.evidence}</td>
                <td className="py-2"><Badge variant="outline">Provisional</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <h2 className="mb-2 text-lg font-semibold text-primary">Pilot capability coverage</h2>
      <p className="mb-4 text-sm text-muted-foreground">{total} assessments · {rows.filter((r) => r.current).length} current, validated logs. Missing, outdated and invalid logs count as gaps.</p>
      {error ? <p role="alert" className="text-sm text-destructive">Could not load assessment coverage. Please try again.</p> : isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : total === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No assessments yet. Coverage will appear after an assessment is created.
        </Card>
      ) : (
        <div className="space-y-3">
          {ZIMCHE_ATTRIBUTES.map((a) => {
            const hit = rows.filter((r) => r.covered.has(a.id));
            const missing = rows.filter((r) => !r.covered.has(a.id));
            const pct = Math.round((hit.length / total) * 100);
            return (
              <Card key={a.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{a.name}</span>
                    {a.core && <Badge variant="secondary">Pilot core</Badge>}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {hit.length} of {total} assessments · {pct}%
                  </span>
                </div>
                <Progress value={pct} className="mt-3" />
                {missing.length > 0 && (
                  <div className="mt-3 text-xs text-muted-foreground">
                    Missing in:{" "}
                    {missing.map((m, i) => (
                      <span key={m.id}>
                        {i > 0 && ", "}
                        <Link to="/assessments/$id/review" params={{ id: m.id }} className="text-primary hover:underline">
                          {m.title}
                          {m.course ? ` (${m.course})` : ""}
                        </Link>
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
