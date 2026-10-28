import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ZIMCHE_ATTRIBUTES, coveredAttributes } from "@/lib/zimcheMapping";
import { standardsTable, ZNQF_LEVELS, DEFAULT_ZNQF_LEVEL } from "@/lib/standardsMapping";

export const Route = createFileRoute("/_authenticated/zimche")({
  head: () => ({
    meta: [
      { title: "ZIMCHE gap tracker — KudzidzisAI" },
      { name: "description", content: "See which ZIMCHE graduate attributes your redesigned assessments cover and which they still miss." },
      { property: "og:title", content: "ZIMCHE gap tracker — KudzidzisAI" },
      { property: "og:description", content: "Graduate attribute coverage across every governance log." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ZimcheTracker,
});

function ZimcheTracker() {
  const { data, isLoading } = useQuery({
    queryKey: ["zimche-tracker"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("governance_logs")
        .select("assessment_id, created_at, log_json, assessments(title, course_code)")
        .is("superseded_at", null)
        .order("created_at", { ascending: false });
      if (error) throw error;
      // Latest log per assessment only.
      const seen = new Set<string>();
      return (data ?? [])
        .filter((l) => (seen.has(l.assessment_id) ? false : (seen.add(l.assessment_id), true)))
        .map((l) => ({
          id: l.assessment_id,
          title: (l.assessments as { title?: string } | null)?.title ?? "Untitled",
          course: (l.assessments as { course_code?: string | null } | null)?.course_code ?? "",
          covered: coveredAttributes(
            (l.log_json as { sections?: { zimcheMapping?: string } } | null)?.sections?.zimcheMapping,
          ),
        }));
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
          Every graduate attribute, and how many of your filed governance logs map it. Core attributes
          must appear in every log before QA will clear it for export. Attribute list [VERIFY] against
          the current ZIMCHE framework.
        </p>
      </div>

      <Card className="mb-6 overflow-x-auto p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
            ZNQF × ZIMCHE mapping table
          </h2>
          <span className="text-xs text-muted-foreground">
            Shown at ZNQF Level {DEFAULT_ZNQF_LEVEL} ({ZNQF_LEVELS[DEFAULT_ZNQF_LEVEL].qualification}). Feeds section 7 of every governance log.
          </span>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="py-2 pr-3">Graduate attribute</th>
              <th className="py-2 pr-3">ZNQF expectation</th>
              <th className="py-2 pr-3">Evidence in the assessment</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {standardsTable(DEFAULT_ZNQF_LEVEL).map((r) => (
              <tr key={r.attributeId} className="border-t border-border align-top">
                <td className="py-2 pr-3 font-medium">
                  {r.attribute} {r.core && <Badge variant="secondary" className="ml-1">Core</Badge>}
                </td>
                <td className="py-2 pr-3 text-muted-foreground">{r.expectation}</td>
                <td className="py-2 pr-3 text-muted-foreground">{r.evidence}</td>
                <td className="py-2"><Badge variant="outline">Verification pending</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : total === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No governance logs yet. Generate one from the dashboard and its attributes will appear here.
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
                    {a.core && <Badge variant="secondary">Core</Badge>}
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
