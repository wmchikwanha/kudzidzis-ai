import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  scanText,
  redact,
  FLAG_LABELS,
  FLAG_ACTIONS,
  CHECKLIST_KINDS,
  type Flag,
  type FlagKind,
} from "@/lib/anonymise";
import { StepIndicator } from "@/components/StepIndicator";
import { toast } from "sonner";
import { piiCounts } from "@/lib/pii";
import { sha256Hex } from "@/lib/hash";
import { takePendingText, clearPendingText } from "@/lib/pendingText";

export const Route = createFileRoute("/_authenticated/assessments/$id/anonymise")({
  head: () => ({ meta: [{ title: "Privacy check — KudzidzisAI" }, { name: "description", content: "Review and remove sensitive identifiers before generating assessment variants." }, { property: "og:title", content: "Privacy check — KudzidzisAI" }, { property: "og:description", content: "Review and remove sensitive identifiers before generating assessment variants." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AnonymisePage,
});

function AnonymisePage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data: assessment } = useQuery({
    queryKey: ["assessment", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("assessments").select("*").eq("id", id).single();
      if (error) throw error;
      return data;
    },
  });

  const [text, setText] = useState<string>("");
  const [c1, setC1] = useState(false);
  const [c2, setC2] = useState(false);
  const [c3, setC3] = useState(false);
  const [saving, setSaving] = useState(false);

  const [initialCounts, setInitialCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    if (!assessment || initialCounts) return;
    const raw = takePendingText(id) ?? assessment.redacted_text ?? "";
    setText(raw);
    setInitialCounts(piiCounts(raw));
  }, [assessment, id, initialCounts]);

  const flags = useMemo(() => scanText(text), [text]);

  const counts = useMemo(() => {
    const c = {} as Record<FlagKind, number>;
    for (const f of flags) c[f.kind] = (c[f.kind] ?? 0) + 1;
    return c;
  }, [flags]);

  function removeFlag(f: Flag) {
    setText((t) => redact(t, f));
  }
  function removeAll() {
    let t = text;
    // Redact from end to start to keep offsets stable
    const sorted = [...flags].sort((a, b) => b.start - a.start);
    for (const f of sorted) t = redact(t, f);
    setText(t);
  }

  const allChecked = c1 && c2 && c3;
  const canContinue = allChecked && flags.length === 0 && text.trim().length > 0;

  async function onContinue() {
    setSaving(true);
    const source_sha256 = await sha256Hex(text);
    const { error } = await supabase
      .from("assessments")
      .update({
        redacted_text: text,
        redaction_summary: initialCounts ?? {},
        source_sha256,
        // Interim: column is deprecated and dropped in step two; holds redacted text only.
        original_text: text,
      })
      .eq("id", id);
    setSaving(false);
    if (error) return toast.error(error.message);
    clearPendingText(id);
    navigate({ to: "/assessments/$id/processing", params: { id } });
  }

  // Highlighted segments
  const segments = useMemo(() => {
    if (flags.length === 0) return [{ text, flag: null as Flag | null }];
    const out: { text: string; flag: Flag | null }[] = [];
    let cursor = 0;
    for (const f of flags) {
      if (f.start > cursor) out.push({ text: text.slice(cursor, f.start), flag: null });
      out.push({ text: text.slice(f.start, f.end), flag: f });
      cursor = f.end;
    }
    if (cursor < text.length) out.push({ text: text.slice(cursor), flag: null });
    return out;
  }, [text, flags]);

  return (
    <AppShell>
      <StepIndicator current="anonymise" />
      <div className="mb-6">
        <h1 className="text-3xl text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
          Anonymisation gate
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Nothing is sent to any AI service until you confirm this text is free of student
          identifiers. When you continue we save only the redacted text, a count of what was removed
          per category, and a fingerprint of the redacted text — never the original.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-medium">Assessment text</div>
            {flags.length > 0 && (
              <Button size="sm" variant="outline" onClick={removeAll}>
                Redact all {flags.length}
              </Button>
            )}
          </div>
          <div className="max-h-[420px] overflow-auto rounded-md border border-border bg-muted/30 p-4 text-sm whitespace-pre-wrap font-mono leading-6">
            {segments.map((s, i) =>
              s.flag ? (
                <span key={i} className="rounded bg-accent/25 px-1 text-foreground">
                  {s.text}
                  <button
                    type="button"
                    onClick={() => removeFlag(s.flag!)}
                    className="ml-1 rounded bg-accent px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground hover:opacity-90"
                  >
                    Remove
                  </button>
                </span>
              ) : (
                <span key={i}>{s.text}</span>
              ),
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="text-sm font-medium">What to remove</div>
            <p className="mt-1 text-xs text-muted-foreground">
              {flags.length === 0
                ? "Every check below is clear — nothing sensitive was detected."
                : `${flags.length} item(s) still need attention before generation.`}
            </p>
            <ul className="mt-3 space-y-2.5">
              {CHECKLIST_KINDS.map((kind) => {
                const n = counts[kind] ?? 0;
                return (
                  <li key={kind} className="flex items-start gap-2 text-sm">
                    <span
                      aria-hidden
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        n > 0
                          ? "bg-accent text-accent-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {n > 0 ? n : "✓"}
                    </span>
                    <span>
                      <span className={n > 0 ? "font-medium text-foreground" : "text-muted-foreground"}>
                        {FLAG_LABELS[kind]}
                      </span>
                      {n > 0 && (
                        <span className="block text-xs text-muted-foreground">{FLAG_ACTIONS[kind]}</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-medium">Detected identifiers</div>
            {flags.length === 0 ? (
              <div className="mt-2 text-sm text-muted-foreground">None found. ✔</div>
            ) : (
              <ul className="mt-2 space-y-2 text-sm">
                {flags.map((f, i) => (
                  <li key={i} className="flex items-center justify-between gap-2">
                    <span>
                      <span className="text-muted-foreground">{FLAG_LABELS[f.kind]}:</span>{" "}
                      <span className="font-mono">{f.match}</span>
                    </span>
                    <button
                      className="rounded bg-accent px-2 py-0.5 text-xs text-accent-foreground"
                      onClick={() => removeFlag(f)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-5">
            <div className="text-sm font-medium">Confirm</div>
            <div className="mt-3 space-y-3">
              {[
                ["c1", "No student names in this text", c1, setC1],
                ["c2", "No student ID numbers", c2, setC2],
                ["c3", "No individual marks or grades", c3, setC3],
              ].map(([id, label, val, set]: any) => (
                <label key={id} className="flex items-start gap-2 text-sm">
                  <Checkbox checked={val} onCheckedChange={(v) => set(v === true)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </Card>

          <Button className="w-full" disabled={!canContinue || saving} onClick={onContinue}>
            {saving ? "Saving…" : canContinue ? "Continue" : flags.length > 0 ? `Resolve ${flags.length} flag(s)` : "Tick all boxes to continue"}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}