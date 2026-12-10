import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toWhatsappChunks, stripMarkdown } from "@/lib/whatsapp";
import { stripReplacementMarker } from "@/lib/aiProvider";
import { StepIndicator } from "@/components/StepIndicator";
import { trailPackMarkdown, downloadText } from "@/lib/judgementTrail";
import type { Database } from "@/integrations/supabase/types";
import { toast } from "sonner";

type Variant = Database["public"]["Enums"]["variant_type"];
const LABEL: Record<Variant, string> = {
  ai_assisted: "AI-Assisted",
  ai_limited: "AI-Limited",
  ai_resistant: "AI-Resistant",
};

export const Route = createFileRoute("/_authenticated/assessments/$id/export")({
  head: () => ({ meta: [{ title: "WhatsApp export — KudzidzisAI" }, { name: "description", content: "Prepare redesigned assessments and judgement trail templates for WhatsApp sharing." }, { property: "og:title", content: "WhatsApp export — KudzidzisAI" }, { property: "og:description", content: "Prepare redesigned assessments and judgement trail templates for WhatsApp sharing." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ExportPage,
});

function ExportPage() {
  const { id } = Route.useParams();
  const { data } = useQuery({
    queryKey: ["redesigns", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("redesigns").select("*").eq("assessment_id", id).is("superseded_at", null).order("variant");
      if (error) throw error;
      return data;
    },
  });

  const [chosen, setChosen] = useState<Variant>("ai_assisted");
  const selected = data?.find((r) => r.variant === chosen);
  const chunks = useMemo(
    () => (selected ? toWhatsappChunks(stripMarkdown(stripReplacementMarker(selected.content_markdown))) : []),
    [selected],
  );

  return (
    <AppShell>
      <StepIndicator current="export" />
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Export</div>
        <h1 className="text-3xl text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
          WhatsApp-ready version
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Plain text sized for WhatsApp. Auto-split into messages if longer than 1,500 characters.
        </p>
      </div>

      <Card className="mb-6 border-primary/30 bg-primary/5 p-4">
        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
          Judgement Trail Pack · student templates
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Send these four one-page templates with the assessment: draft history, AI prompts and outputs log,
          decision memo, and feedback-response note. Plain text, so they paste straight into WhatsApp.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            size="sm"
            onClick={() =>
              downloadText(`judgement-trail-${chosen}.txt`, trailPackMarkdown(chosen, "this assessment"))
            }
          >
            Download templates
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(trailPackMarkdown(chosen, "this assessment"));
              toast.success("Templates copied");
            }}
          >
            Copy templates
          </Button>
        </div>
      </Card>

      <div className="mb-4 max-w-xs">
        <Select value={chosen} onValueChange={(v) => setChosen(v as Variant)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {(data ?? []).map((r) => (
              <SelectItem key={r.variant} value={r.variant}>{LABEL[r.variant]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {chunks.map((c, i) => (
          <Card key={i} className="p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{chunks.length > 1 ? `Chunk ${i + 1} of ${chunks.length}` : "Full message"}</span>
              <span>{c.length} chars</span>
            </div>
            <pre className="mt-3 whitespace-pre-wrap rounded-md border border-border bg-muted/40 p-3 font-mono text-xs leading-5">
{c}
            </pre>
            <div className="mt-3">
              <Button
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(c);
                  toast.success("Copied to clipboard");
                }}
              >
                Copy
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}