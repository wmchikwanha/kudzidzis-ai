import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { SAMPLE_QUESTIONS, type SampleQuestion } from "@/lib/sampleQuestions";
import { subjectLabel } from "@/lib/subjectAreas";
import { setPendingText } from "@/lib/pendingText";

export function SampleQuestions() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<SampleQuestion | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftText, setDraftText] = useState("");
  const [draftCode, setDraftCode] = useState("");

  function openEditor(q: SampleQuestion) {
    setEditing(q);
    setDraftTitle(q.title);
    setDraftText(q.originalText);
    setDraftCode(q.courseCode);
  }

  async function useSample(q: SampleQuestion, overrides?: { title?: string; originalText?: string; courseCode?: string }) {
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
        title: overrides?.title?.trim() || q.title,
        course_code: overrides?.courseCode?.trim() || q.courseCode,
        subject_area: q.subjectArea,
        // Raw text is never stored; it stays in memory until the privacy gate passes.
        original_text: "",
        source_file_name: null,
        status: "draft",
      })
      .select("id")
      .single();
    setBusyId(null);
    if (error || !data) return toast.error(error?.message ?? "Could not load sample");
    setPendingText(data.id, overrides?.originalText ?? q.originalText);
    await queryClient.invalidateQueries({ queryKey: ["assessments"] });
    setEditing(null);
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
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEditor(q)} disabled={busyId !== null}>
                  Edit
                </Button>
                <Button size="sm" onClick={() => useSample(q)} disabled={busyId !== null}>
                  {busyId === q.id ? "Loading…" : "Use this"}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Tweak this question</DialogTitle>
            <DialogDescription>
              Edit the wording, marks or scenario, then generate the three AI-era variants from your
              edited version. The original sample stays unchanged.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Title</label>
              <Input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Course code</label>
              <Input value={draftCode} onChange={(e) => setDraftCode(e.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Question text</label>
              <Textarea
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                rows={14}
                className="mt-1 font-mono text-xs leading-6"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              disabled={busyId !== null || draftText.trim().length < 20}
              onClick={() =>
                editing && useSample(editing, { title: draftTitle, originalText: draftText, courseCode: draftCode })
              }
            >
              {busyId !== null ? "Working…" : "Save & regenerate variants"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
