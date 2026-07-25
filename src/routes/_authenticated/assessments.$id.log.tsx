import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { generateGovernanceLog, type LogDocument } from "@/lib/aiProvider";
import { shortHash, sha256Hex } from "@/lib/hash";
import { subjectLabel } from "@/lib/subjectAreas";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/assessments/$id/log")({
  head: () => ({ meta: [{ title: "Governance Log — KudzidzisAI" }] }),
  component: LogPage,
});

function LogPage() {
  const { id } = Route.useParams();
  const [doc, setDoc] = useState<LogDocument | null>(null);
  const [hash, setHash] = useState<string>("");

  const { data } = useQuery({
    queryKey: ["log-source", id],
    queryFn: async () => {
      const [a, r, p] = await Promise.all([
        supabase.from("assessments").select("*").eq("id", id).single(),
        supabase.from("redesigns").select("*").eq("assessment_id", id).order("variant"),
        supabase.from("profiles").select("*").maybeSingle(),
      ]);
      if (a.error) throw a.error;
      if (r.error) throw r.error;
      return { assessment: a.data, redesigns: r.data, profile: p.data };
    },
  });

  useEffect(() => {
    if (!data) return;
    (async () => {
      const generated = await generateGovernanceLog({
        assessmentTitle: data.assessment.title,
        courseCode: data.assessment.course_code ?? undefined,
        subjectArea: data.assessment.subject_area,
        originalText: data.assessment.original_text,
        variants: data.redesigns as any,
        lecturer: {
          fullName: data.profile?.full_name,
          institution: data.profile?.institution,
          department: data.profile?.department,
        },
      });
      setDoc(generated);
      const h = await shortHash(JSON.stringify(generated));
      setHash(h);
      const fullHash = await sha256Hex(JSON.stringify(generated));
      // persist
      await supabase.from("governance_logs").insert({
        assessment_id: id,
        user_id: (await supabase.auth.getUser()).data.user!.id,
        log_json: generated as any,
        document_hash: fullHash,
      });
      await supabase.from("assessments").update({ status: "log_generated" }).eq("id", id);
    })();
  }, [data, id]);

  async function downloadPdf() {
    if (!doc) return;
    const { default: jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const marginX = 56;
    let y = 72;

    pdf.setFillColor(27, 67, 50);
    pdf.rect(0, 0, pdf.internal.pageSize.getWidth(), 36, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(11);
    pdf.text("KUDZIDZISAI · FACULTY AI GOVERNANCE WORKBENCH", marginX, 23);

    pdf.setTextColor(20, 20, 20);
    pdf.setFontSize(20);
    pdf.text("Faculty AI Governance Log", marginX, y);
    y += 24;

    pdf.setFontSize(10);
    pdf.setTextColor(80, 80, 80);
    pdf.text(`Generated ${new Date(doc.generatedAt).toLocaleString()}   ·   Doc hash ${hash}`, marginX, y);
    y += 24;

    const write = (heading: string, body: string) => {
      pdf.setFontSize(12);
      pdf.setTextColor(27, 67, 50);
      pdf.text(heading, marginX, y);
      y += 14;
      pdf.setFontSize(10);
      pdf.setTextColor(20, 20, 20);
      const lines = pdf.splitTextToSize(body, pdf.internal.pageSize.getWidth() - marginX * 2);
      for (const line of lines) {
        if (y > pdf.internal.pageSize.getHeight() - 60) {
          pdf.addPage();
          y = 72;
        }
        pdf.text(line, marginX, y);
        y += 13;
      }
      y += 10;
    };

    write("Lecturer", doc.sections.lecturer);
    write("Original Assessment", doc.sections.originalAssessment);
    write("Redesign Rationale", doc.sections.redesignRationale);
    write("AI Tools Considered", doc.sections.aiToolsConsidered);
    write("Pedagogical Justification", doc.sections.pedagogicalJustification);
    write("Workforce Alignment Reasoning", doc.sections.workforceAlignment);

    pdf.save(`governance-log-${hash}.pdf`);
    toast.success("PDF downloaded");
  }

  if (!data || !doc) return <AppShell><div className="text-sm text-muted-foreground">Preparing log…</div></AppShell>;

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Governance</div>
          <h1 className="text-3xl text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
            Faculty AI Governance Log
          </h1>
        </div>
        <Button onClick={downloadPdf}>Download PDF</Button>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="bg-primary px-8 py-4 text-primary-foreground">
          <div className="text-[10px] uppercase tracking-[0.22em] opacity-80">KudzidzisAI · Faculty AI Governance Workbench</div>
          <div className="mt-1 text-xl" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
            {doc.sections.header}
          </div>
        </div>
        <div className="space-y-6 px-8 py-8">
          <div className="grid grid-cols-2 gap-6 border-b border-border pb-6 text-sm">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Assessment</div>
              <div className="mt-1 font-medium">{data.assessment.title}</div>
              <div className="text-xs text-muted-foreground">
                {data.assessment.course_code ? data.assessment.course_code + " · " : ""}
                {subjectLabel(data.assessment.subject_area)}
              </div>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <div>Generated: {new Date(doc.generatedAt).toLocaleString()}</div>
              <div>Doc hash (SHA-256): <span className="font-mono">{hash}</span></div>
            </div>
          </div>

          {(
            [
              ["Lecturer", doc.sections.lecturer],
              ["Original Assessment", doc.sections.originalAssessment],
              ["Redesign Rationale", doc.sections.redesignRationale],
              ["AI Tools Considered", doc.sections.aiToolsConsidered],
              ["Pedagogical Justification", doc.sections.pedagogicalJustification],
              ["Workforce Alignment Reasoning", doc.sections.workforceAlignment],
            ] as const
          ).map(([h, b]) => (
            <section key={h}>
              <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">{h}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">{b}</p>
            </section>
          ))}
        </div>
      </Card>
    </AppShell>
  );
}