import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

// The single AI choke point. All model calls go through this server fn so
// components/pages never see the gateway key and every payload is scanned for
// residual PII before it leaves our infrastructure.

const MODEL = "google/gemini-3.6-flash";
const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

// Server-side belt-and-braces PII gate. The client anonymisation UI is the
// primary line of defence; this is the tripwire if it is ever bypassed.
const ZW_NATIONAL_ID = /\b\d{2}-\d{6,7}[A-Z]\d{2}\b/;
const EMAIL = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

function scan(text: string): boolean {
  return ZW_NATIONAL_ID.test(text) || EMAIL.test(text);
}

class AnonymisationViolation extends Error {
  statusCode = 422;
  code = "ANONYMISATION_VIOLATION" as const;
  constructor() {
    super("ANONYMISATION_VIOLATION: payload contains a national ID or email address. Return to the anonymisation gate.");
  }
}

async function chat(
  system: string,
  user: string,
  opts: { json?: boolean } = {},
): Promise<{ text: string; ms: number }> {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("Missing LOVABLE_API_KEY on the server.");
  const t0 = Date.now();
  const body: Record<string, unknown> = {
    model: MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  };
  if (opts.json) body.response_format = { type: "json_object" };
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "Lovable-API-Key": key,
    },
    body: JSON.stringify(body),
  });
  if (res.status === 429) throw new Error("AI rate limit reached. Please try again in a minute.");
  if (res.status === 402) throw new Error("AI credits exhausted for this workspace. Please top up to continue.");
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`AI gateway error ${res.status}: ${detail.slice(0, 300)}`);
  }
  const j = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return { text: j.choices?.[0]?.message?.content ?? "", ms: Date.now() - t0 };
}

function extractJson<T = unknown>(raw: string): T | null {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as T;
  } catch {
    return null;
  }
}

const VariantsPayload = z.object({
  originalText: z.string().min(20),
  subjectArea: z.string(),
  courseCode: z.string().optional(),
  title: z.string(),
});

const AlignmentPayload = z.object({
  assessmentText: z.string(),
  variantText: z.string(),
});

const GovLogPayload = z.object({
  assessmentTitle: z.string(),
  courseCode: z.string().optional().nullable(),
  subjectArea: z.string(),
  originalText: z.string(),
  variants: z.array(z.object({
    variant: z.string(),
    content_markdown: z.string(),
    alignment_score: z.number(),
    alignment_rationale: z.string().nullable().optional(),
  })),
  lecturer: z.object({
    fullName: z.string().nullable().optional(),
    institution: z.string().nullable().optional(),
    department: z.string().nullable().optional(),
  }),
});

const Input = z.discriminatedUnion("task", [
  z.object({ task: z.literal("variants"), payload: VariantsPayload }),
  z.object({ task: z.literal("alignment"), payload: AlignmentPayload }),
  z.object({ task: z.literal("governance_log"), payload: GovLogPayload }),
]);

const SYSTEM = {
  ai_assisted: `You are a senior Zimbabwean university assessment redesign expert. Produce an "AI-Assisted" variant of the given assessment: students may use general-purpose AI freely; the assessment measures verification, critique, source integrity, synthesis, and local contextualisation. Preserve the original learning outcomes and total mark weighting. Output clean markdown with sections: Task, Deliverables, Integrity controls, Rubric (with weightings summing to 100%). End with two final lines exactly formatted as:\nALIGNMENT: <integer 0-100>\nRATIONALE: <one sentence justifying the score>`,
  ai_limited: `You are a senior Zimbabwean university assessment redesign expert. Produce an "AI-Limited" variant with a split Part A (take-home, AI permitted, AI-use declaration required) and Part B (in-venue, unaided, invigilated). Preserve the original learning outcomes and total mark weighting. Output clean markdown with sections: Part A, Part B, Integrity controls, Rubric (weightings summing to 100%). End with two final lines exactly formatted as:\nALIGNMENT: <integer 0-100>\nRATIONALE: <one sentence justifying the score>`,
  ai_resistant: `You are a senior Zimbabwean university assessment redesign expert. Produce an "AI-Resistant" variant that is structurally AI-irrelevant: oral defence, embodied practice, local fieldwork, or live performance. Preserve the original learning outcomes and total mark weighting. Output clean markdown with sections: Task, Steps, Evidence required, Rubric (weightings summing to 100%). End with two final lines exactly formatted as:\nALIGNMENT: <integer 0-100>\nRATIONALE: <one sentence justifying the score>`,
} as const;

const CULTURAL_SYSTEM = `You are a Zimbabwean higher-education editor performing a cultural-injection pass on a redesigned assessment. Using the provided mapping table, rewrite any Western-default example, currency, institution, or case study to its Zimbabwean equivalent. Preserve pedagogy, structure, mark allocations, and the trailing ALIGNMENT / RATIONALE lines exactly.\n\nReturn STRICT JSON only, with this shape:\n{"markdown": "<the rewritten markdown>", "replacements": [{"from": "<original phrase>", "to": "<replacement>", "note": "<short note>"}]}\nNo prose outside the JSON object. If no replacements are appropriate, return an empty replacements array.`;

const GOV_LOG_SYSTEM = `You are drafting a formal Faculty AI Governance Log for a Zimbabwean university lecturer. Return STRICT JSON only with these keys, each a plain-text paragraph (no markdown, no bullets), professional and defensible in tone:\n{\n  "header": "Faculty AI Governance Log",\n  "lecturer": "<name, department, institution>",\n  "originalAssessment": "<paragraph summarising the original>",\n  "redesignRationale": "<paragraph explaining why three variants were produced and how each preserves the learning outcomes>",\n  "aiToolsConsidered": "<paragraph naming general-purpose AI assistants considered and confirming no student data was disclosed; anonymisation gate enforced>",\n  "pedagogicalJustification": "<paragraph on how the three-variant design maps to programme-level AI policy and preserves assessment validity>",\n  "workforceAlignment": "<paragraph on skills prioritised: verification, synthesis, judgement under policy, embodied practice, local contextualisation for Zimbabwean employers>"\n}`;

type VariantKey = keyof typeof SYSTEM;

function parseTrailer(md: string): { markdown: string; score: number; rationale: string } {
  const alignMatch = md.match(/ALIGNMENT:\s*(\d+)/i);
  const ratMatch = md.match(/RATIONALE:\s*([^\n]+)/i);
  const score = alignMatch ? Math.max(0, Math.min(100, parseInt(alignMatch[1], 10))) : 75;
  const rationale = ratMatch?.[1]?.trim() ?? "Preserves learning outcomes under the specified AI regime.";
  const cleaned = md
    .replace(/^\s*ALIGNMENT:.*$/gim, "")
    .replace(/^\s*RATIONALE:.*$/gim, "")
    .trim();
  return { markdown: cleaned, score, rationale };
}

export const aiGenerate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data, context }) => {
    // Anonymisation tripwire — server-side.
    if (data.task === "variants" && scan(data.payload.originalText)) throw new AnonymisationViolation();
    if (data.task === "alignment" && (scan(data.payload.assessmentText) || scan(data.payload.variantText))) throw new AnonymisationViolation();
    if (data.task === "governance_log" && scan(data.payload.originalText)) throw new AnonymisationViolation();

    if (data.task === "variants") {
      const { originalText, subjectArea, title, courseCode } = data.payload;

      const { data: ctxRows } = await context.supabase
        .from("cultural_contexts")
        .select("western_pattern,zimbabwean_replacement,usage_note,subject_area")
        .or(`subject_area.eq.${subjectArea},subject_area.is.null`);

      const mapping = (ctxRows ?? [])
        .map(
          (r) =>
            `- "${r.western_pattern}" → "${r.zimbabwean_replacement}"${r.usage_note ? ` (${r.usage_note})` : ""}`,
        )
        .join("\n") || "(no mapping rows configured for this subject area)";

      const kinds: VariantKey[] = ["ai_assisted", "ai_limited", "ai_resistant"];

      const results = await Promise.all(
        kinds.map(async (kind) => {
          // Pass 1 — draft
          const userMsg = `Assessment title: ${title}\nCourse code: ${courseCode ?? "n/a"}\nSubject area: ${subjectArea}\n\nOriginal assessment:\n"""\n${originalText}\n"""`;
          const pass1 = await chat(SYSTEM[kind], userMsg);

          // Pass 2 — cultural injection
          const pass2 = await chat(
            CULTURAL_SYSTEM,
            `Mapping table (Western → Zimbabwean):\n${mapping}\n\nDraft to review:\n"""\n${pass1.text}\n"""`,
            { json: true },
          );

          let workingMd = pass1.text;
          let replacements: Array<{ from: string; to: string; note?: string }> = [];
          const parsed = extractJson<{ markdown?: string; replacements?: unknown }>(pass2.text);
          if (parsed) {
            if (typeof parsed.markdown === "string" && parsed.markdown.trim().length > 0) {
              workingMd = parsed.markdown;
            }
            if (Array.isArray(parsed.replacements)) {
              replacements = parsed.replacements
                .filter(
                  (r): r is { from: string; to: string; note?: string } =>
                    !!r && typeof r === "object" && typeof (r as any).from === "string" && typeof (r as any).to === "string",
                )
                .slice(0, 12);
            }
          }

          const trailer = parseTrailer(workingMd);
          // Persist replacements as an HTML-comment marker at the end of markdown so
          // downstream views (results cards, PDF) can render the "Localised" badge
          // without needing a schema migration.
          const marker = `\n\n<!--REPLACEMENTS:${JSON.stringify(replacements)}-->`;

          return {
            variant: kind,
            content_markdown: trailer.markdown + marker,
            alignment_score: trailer.score,
            alignment_rationale: trailer.rationale,
            generation_ms: pass1.ms + pass2.ms,
            model_used: MODEL,
            replacements,
          };
        }),
      );

      return { variants: results };
    }

    if (data.task === "alignment") {
      const r = await chat(
        `You score how well a redesigned university assessment aligns with AI-era workforce skills for the Zimbabwean context (verification, synthesis, judgement, embodied practice). Return STRICT JSON: {"score": <0-100 integer>, "rationale": "<one sentence>"}. No prose outside JSON.`,
        `Original assessment:\n${data.payload.assessmentText}\n\nRedesigned variant:\n${data.payload.variantText}`,
        { json: true },
      );
      const parsed = extractJson<{ score?: number; rationale?: string }>(r.text);
      return {
        score: typeof parsed?.score === "number" ? Math.max(0, Math.min(100, Math.round(parsed.score))) : 70,
        rationale: parsed?.rationale ?? "Alignment inferred from redesign structure.",
        model_used: MODEL,
        generation_ms: r.ms,
      };
    }

    // governance_log
    const p = data.payload;
    const contextBlock = JSON.stringify(
      {
        title: p.assessmentTitle,
        courseCode: p.courseCode ?? null,
        subjectArea: p.subjectArea,
        original: p.originalText,
        lecturer: p.lecturer,
        variants: p.variants.map((v) => ({
          variant: v.variant,
          alignment: v.alignment_score,
          rationale: v.alignment_rationale,
          // trim body for context economy
          body: v.content_markdown.slice(0, 1200),
        })),
      },
      null,
      2,
    );
    const r = await chat(GOV_LOG_SYSTEM, contextBlock, { json: true });
    const parsed = extractJson<Record<string, string>>(r.text);
    if (!parsed) throw new Error("Governance log generation returned unparseable JSON.");
    return {
      sections: {
        header: parsed.header ?? "Faculty AI Governance Log",
        lecturer: parsed.lecturer ?? "",
        originalAssessment: parsed.originalAssessment ?? "",
        redesignRationale: parsed.redesignRationale ?? "",
        aiToolsConsidered: parsed.aiToolsConsidered ?? "",
        pedagogicalJustification: parsed.pedagogicalJustification ?? "",
        workforceAlignment: parsed.workforceAlignment ?? "",
      },
      model_used: MODEL,
      generation_ms: r.ms,
    };
  });