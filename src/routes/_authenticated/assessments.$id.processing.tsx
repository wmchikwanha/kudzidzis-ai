import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { generateAssessmentVariants } from "@/lib/aiProvider";
import { StepIndicator } from "@/components/StepIndicator";
import { toast } from "sonner";
import { assessmentText } from "@/lib/pendingText";

export const Route = createFileRoute("/_authenticated/assessments/$id/processing")({
  head: () => ({ meta: [{ title: "Redesigning… — KudzidzisAI" }] }),
  component: Processing,
});

const VARIANTS = [
  { key: "ai_assisted", label: "AI-Assisted" },
  { key: "ai_limited", label: "AI-Limited" },
  { key: "ai_resistant", label: "AI-Resistant" },
] as const;

function Processing() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Record<string, "pending" | "done">>({
    ai_assisted: "pending",
    ai_limited: "pending",
    ai_resistant: "pending",
  });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const { data: a, error } = await supabase.from("assessments").select("*").eq("id", id).single();
      if (error || !a) return toast.error(error?.message ?? "Not found");

      let variants;
      try {
        variants = await generateAssessmentVariants({
          originalText: assessmentText(a),
          subjectArea: a.subject_area,
          courseCode: a.course_code ?? undefined,
          title: a.title,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Generation failed.";
        if (msg.includes("ANONYMISATION_VIOLATION")) {
          toast.error("Anonymisation violation — please redact identifiers first.");
          return navigate({ to: "/assessments/$id/anonymise", params: { id } });
        }
        toast.error(msg);
        return navigate({ to: "/dashboard" });
      }

      for (const v of variants) {
        setStatus((s) => ({ ...s, [v.variant]: "done" }));
        await new Promise((r) => setTimeout(r, 250));
      }

      await supabase.from("redesigns").delete().eq("assessment_id", id);
      const { error: insErr } = await supabase.from("redesigns").insert(
        variants.map((v) => ({
          assessment_id: id,
          variant: v.variant,
          content_markdown: v.content_markdown,
          alignment_score: v.alignment_score,
          alignment_rationale: v.alignment_rationale,
          model_used: v.model_used,
          generation_ms: v.generation_ms,
          prompt_version: v.prompt_version ?? null,
          scoring_version: v.scoring_version ?? null,
          validation_status: v.validation_status ?? "unvalidated",
          validation_errors: (v.validation_errors ?? []) as any,
        })),
      );
      if (insErr) return toast.error(insErr.message);
      await supabase.from("assessments").update({ status: "variants_generated" }).eq("id", id);
      navigate({ to: "/assessments/$id/results", params: { id } });
    })();
  }, [id, navigate]);

  return (
    <AppShell>
      <StepIndicator current="assay" />
      <h1 className="text-3xl text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
        Redesigning your assessment
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Generating three defensible variants in parallel — draft pass then a Zimbabwean cultural-injection pass.
      </p>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {VARIANTS.map((v) => (
          <Card key={v.key} className="p-5">
            <div className="flex items-center justify-between">
              <div className="font-medium">{v.label}</div>
              <div className={`text-xs ${status[v.key] === "done" ? "text-primary" : "text-muted-foreground"}`}>
                {status[v.key] === "done" ? "✓ Done" : "Generating…"}
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className={`h-3 rounded ${status[v.key] === "done" ? "bg-primary/20" : "animate-pulse bg-muted"}`} />
              <div className={`h-3 rounded ${status[v.key] === "done" ? "bg-primary/20" : "animate-pulse bg-muted"}`} style={{ width: "80%" }} />
              <div className={`h-3 rounded ${status[v.key] === "done" ? "bg-primary/20" : "animate-pulse bg-muted"}`} style={{ width: "60%" }} />
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}