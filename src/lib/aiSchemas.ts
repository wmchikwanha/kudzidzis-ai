// Strict output contracts for every AI response. Pure module: shared by the
// server choke point and tests. A response that fails its schema is retried
// once with the errors fed back; a second failure is stored as 'invalid'.
import { z } from "zod";

export const CriterionSchema = z.object({
  score: z.number().int().min(0).max(20),
  justification: z.string().trim().min(10),
});

export const ScoringSchema = z.object({
  score: z.number().int().min(0).max(99),
  criteria: z.record(CriterionSchema).refine((c) => Object.keys(c).length === 5, {
    message: "criteria must contain exactly 5 entries",
  }),
  rationale: z.string().trim().min(20),
});

export const CulturalSchema = z.object({
  markdown: z.string().trim().min(200),
  replacements: z
    .array(z.object({ from: z.string().min(1), to: z.string().min(1), note: z.string().optional() }))
    .max(12),
});

const section = z.string().trim().min(20);
export const GovLogSchema = z.object({
  header: z.string().trim().min(3),
  identification: section,
  originalAssessment: section,
  redesignRationale: section,
  aiToolsConsidered: section,
  pedagogicalJustification: section,
  workforceAlignment: section,
  zimcheMapping: section,
  integrityFairness: section,
  declaration: section,
});

export type ValidationStatus = "valid" | "invalid";

export function parseJsonLoose(raw: string): unknown {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[0]);
  } catch {
    return null;
  }
}

export function validateOutput<T>(
  schema: z.ZodType<T>,
  raw: string,
): { ok: true; data: T } | { ok: false; errors: string[] } {
  const json = parseJsonLoose(raw);
  if (json === null) return { ok: false, errors: ["response was not a JSON object"] };
  const r = schema.safeParse(json);
  if (r.success) return { ok: true, data: r.data };
  return {
    ok: false,
    errors: r.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).slice(0, 10),
  };
}
