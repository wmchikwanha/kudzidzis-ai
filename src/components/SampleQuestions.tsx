import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { SAMPLE_QUESTIONS, type SampleQuestion } from "@/lib/sampleQuestions";
import { subjectLabel } from "@/lib/subjectAreas";

export function SampleQuestions() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function useSample(q: SampleQuestion) {
    setBusyId(q.id);
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) {
      setBusyId(null);
      return toast.error("Demo session not ready — reload the page.");
    }
    const { data, error } = await supabase
      .from("assessments")
      .insert({
        user_id: userRes.user.id,
        title: q.title,
        course_code: q.courseCode,
        subject_area: q.subjectArea,
        original_text: q.originalText,
        source_file_name: null,
        status: "draft",
      })
      .select("id")
      .single();
    setBusyId(null);
    if (error || !data) return toast.error(error?.message ?? "Could not load sample");
    await queryClient.invalidateQueries({ queryKey: ["assessments"] });
    navigate({ to: "/assessments/$id/anonymise", params: { id: data.id } });
  }

  return (
    <section className="mb-10">
      <div className="mb-3">
        <h2
          className="text-xl text-primary"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
        >
          Start from a sample question
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Zimbabwe-focused exam questions, ready to run. Pick one and you go straight through the
          privacy check to three AI-era variants — no pasting needed.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {SAMPLE_QUESTIONS.map((q) => (
          <Card key={q.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-medium text-foreground">{q.title}</span>
              <Badge variant="secondary" className="shrink-0">{q.courseCode}</Badge>
            </div>
            <p className="mt-2 flex-1 text-xs text-muted-foreground">{q.summary}</p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                {subjectLabel(q.subjectArea)}
              </span>
              <Button size="sm" onClick={() => useSample(q)} disabled={busyId !== null}>
                {busyId === q.id ? "Loading…" : "Use this"}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
