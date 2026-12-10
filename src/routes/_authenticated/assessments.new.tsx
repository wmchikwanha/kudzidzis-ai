import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SUBJECT_AREAS, type SubjectArea } from "@/lib/subjectAreas";
import { parseUploadedFile } from "@/lib/fileParse";
import { DEMO_ASSESSMENT } from "@/lib/demoAssessment";
import { StepIndicator } from "@/components/StepIndicator";
import { toast } from "sonner";
import { z } from "zod";
import { setPendingText } from "@/lib/pendingText";

export const Route = createFileRoute("/_authenticated/assessments/new")({
  head: () => ({ meta: [{ title: "New assessment — KudzidzisAI" }, { name: "description", content: "Capture a tertiary assessment for privacy checking and AI-era redesign." }, { property: "og:title", content: "New assessment — KudzidzisAI" }, { property: "og:description", content: "Capture a tertiary assessment for privacy checking and AI-era redesign." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: NewAssessment,
});

const schema = z.object({
  title: z.string().trim().min(1).max(200),
  courseCode: z.string().trim().max(50).optional(),
  originalText: z.string().trim().min(20, "Please paste at least a full question."),
});

function NewAssessment() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [subjectArea, setSubjectArea] = useState<SubjectArea>("other");
  const [originalText, setOriginalText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function loadDemo() {
    setTitle(DEMO_ASSESSMENT.title);
    setCourseCode(DEMO_ASSESSMENT.courseCode);
    setSubjectArea(DEMO_ASSESSMENT.subjectArea);
    setOriginalText(DEMO_ASSESSMENT.originalText);
    setFileName(null);
    toast.success("Demo assessment loaded — no student data included.");
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setBusy(true);
      const text = await parseUploadedFile(f);
      setOriginalText(text);
      setFileName(f.name);
      toast.success(`Parsed ${f.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not parse file");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse({ title, courseCode, originalText });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) {
      setBusy(false);
      return toast.error("Not signed in");
    }
    const { data, error } = await supabase
      .from("assessments")
      .insert({
        user_id: userRes.user.id,
        title: parsed.data.title,
        course_code: parsed.data.courseCode || null,
        subject_area: subjectArea,
        // Raw text is never stored; it stays in memory until the privacy gate passes.
        original_text: "",
        source_file_name: fileName,
        status: "draft",
      })
      .select("id")
      .single();
    setBusy(false);
    if (error || !data) return toast.error(error?.message ?? "Could not create assessment");
    setPendingText(data.id, parsed.data.originalText);
    navigate({ to: "/assessments/$id/anonymise", params: { id: data.id } });
  }

  return (
    <AppShell>
      <StepIndicator current="paste" />
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
              New assessment
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Paste the original assessment or upload a PDF / DOCX. Nothing is sent to any AI service until
              the anonymisation gate passes.
            </p>
          </div>
          <Button type="button" variant="outline" onClick={loadDemo}>
            Load demo assessment
          </Button>
        </div>
        <div className="mt-4 border-l-2 border-accent bg-accent/5 px-3 py-2 text-xs text-foreground">
          <span className="font-semibold text-accent">What we store.</span>{" "}
          Your pasted text stays in this browser tab only. After the privacy check passes we save just
          the redacted text, a count of what was removed in each category, and a fingerprint of the
          redacted text. The original is never saved. You are still the primary safeguard: never paste
          student names, national IDs, phone numbers, emails, or individual marks.
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={200} placeholder="Introduction to Macroeconomics — Test 2" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="course">Course code</Label>
              <Input id="course" value={courseCode} onChange={(e) => setCourseCode(e.target.value)} maxLength={50} placeholder="ECO 201" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Subject area</Label>
            <Select value={subjectArea} onValueChange={(v) => setSubjectArea(v as SubjectArea)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {SUBJECT_AREAS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="file">Upload PDF or DOCX (optional)</Label>
            <Input id="file" type="file" accept=".pdf,.docx,.txt" onChange={onFile} />
            {fileName && <div className="text-xs text-muted-foreground">Parsed from: {fileName}</div>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="text">Original assessment text</Label>
            <Textarea
              id="text"
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              rows={12}
              placeholder="Paste the question(s) here…"
              required
            />
            <div className="text-xs text-muted-foreground">{originalText.length} characters</div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Continue to privacy check"}</Button>
          </div>
        </form>
      </Card>
    </AppShell>
  );
}