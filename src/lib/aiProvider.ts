// THE ONE AI CHOKE POINT.
// No component may call an AI API directly. All calls go through the
// `aiGenerate` server function which enforces server-side anonymisation and
// hides the gateway key. Swap gateways there without touching page code.
import { aiGenerate } from "./ai.functions";

export type VariantKind = "ai_assisted" | "ai_limited" | "ai_resistant";

export interface RedesignInput {
  originalText: string;
  subjectArea: string;
  courseCode?: string;
  title: string;
  assessmentId?: string;
  onlyVariant?: VariantKind;
}

export interface VariantResult {
  variant: VariantKind;
  content_markdown: string;
  alignment_score: number;
  alignment_rationale: string;
  generation_ms: number;
  model_used: string;
  alignment_criteria?: Record<string, { score: number; justification: string }>;
  prompt_version?: string;
  scoring_version?: string;
  validation_status?: "valid" | "invalid";
  validation_errors?: string[];
}

export type VariantSet = VariantResult[];

export interface AlignmentScore {
  score: number;
  rationale: string;
  criteria?: Record<string, { score: number; justification: string }>;
}

export interface LogInput {
  assessmentTitle: string;
  courseCode?: string;
  subjectArea: string;
  level?: string | null;
  originalText: string;
  variants: VariantResult[];
  lecturer: { fullName?: string | null; institution?: string | null; department?: string | null };
}

export interface LogDocument {
  generatedAt: string;
  sections: {
    header: string;
    identification: string;
    originalAssessment: string;
    redesignRationale: string;
    aiToolsConsidered: string;
    pedagogicalJustification: string;
    workforceAlignment: string;
    zimcheMapping: string;
    integrityFairness: string;
    declaration: string;
  };
  raw: LogInput;
  validation_status?: "valid" | "invalid";
  validation_errors?: string[];
  prompt_version?: string;
  model_used?: string;
  standards_reference?: { version: string; title: string; url: string; attributeListVerified: boolean };
}

export interface Replacement { from: string; to: string; note?: string }

// A "localised" replacement is only meaningful when the Western pattern was
// genuinely swapped for a different Zimbabwean entity. Identity mappings and
// mere acronym expansions (e.g. "NYSE → New York Stock Exchange") are dropped.
function isRealReplacement(r: Replacement): boolean {
  const from = (r.from ?? "").trim();
  const to = (r.to ?? "").trim();
  if (!from || !to) return false;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const a = norm(from);
  const b = norm(to);
  if (a === b) return false;
  // acronym expansion in either direction
  if (a.length <= 6 && b.includes(a)) return false;
  if (b.length <= 6 && a.includes(b)) return false;
  return true;
}

export function extractReplacements(md: string): Replacement[] {
  const m = md.match(/<!--REPLACEMENTS:([\s\S]*?)-->/);
  if (!m) return [];
  try {
    const parsed = JSON.parse(m[1]);
    return Array.isArray(parsed) ? (parsed as Replacement[]).filter(isRealReplacement) : [];
  } catch {
    return [];
  }
}

export function stripReplacementMarker(md: string): string {
  return md.replace(/\n*<!--REPLACEMENTS:[\s\S]*?-->\s*$/, "").trim();
}

function toFriendly(err: unknown): never {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("RUN_IN_PROGRESS")) throw new Error("A generation is already running for this assessment. Please wait for it to finish.");
  if (raw.includes("ANONYMISATION_VIOLATION")) {
    throw new Error("ANONYMISATION_VIOLATION: this text still contains student identifiers. Return to the anonymisation gate.");
  }
  throw new Error(raw);
}

export async function generateAssessmentVariants(input: RedesignInput): Promise<VariantSet> {
  try {
    const res = await aiGenerate({
      data: {
        task: "variants",
        payload: {
          originalText: input.originalText,
          subjectArea: input.subjectArea,
          courseCode: input.courseCode,
          title: input.title,
          assessmentId: input.assessmentId,
          onlyVariant: input.onlyVariant,
        },
      },
    });
    return (res as { variants: VariantResult[] }).variants;
  } catch (err) {
    toFriendly(err);
  }
}

export async function generateWorkforceAlignment(assessmentText: string, variantText: string): Promise<AlignmentScore> {
  try {
    const res = (await aiGenerate({
      data: { task: "alignment", payload: { assessmentText, variantText } },
    })) as AlignmentScore;
    return { score: res.score, rationale: res.rationale, criteria: res.criteria };
  } catch (err) {
    toFriendly(err);
  }
}

export async function generateGovernanceLog(input: LogInput): Promise<LogDocument> {
  try {
    const res = (await aiGenerate({
      data: {
        task: "governance_log",
        payload: {
          assessmentTitle: input.assessmentTitle,
          courseCode: input.courseCode ?? null,
          subjectArea: input.subjectArea,
          level: input.level ?? null,
          originalText: input.originalText,
          variants: input.variants.map((v) => ({
            variant: v.variant,
            content_markdown: stripReplacementMarker(v.content_markdown),
            alignment_score: v.alignment_score,
            alignment_rationale: v.alignment_rationale,
          })),
          lecturer: {
            fullName: input.lecturer.fullName ?? null,
            institution: input.lecturer.institution ?? null,
            department: input.lecturer.department ?? null,
          },
        },
      },
    })) as { sections: LogDocument["sections"]; validation_status: "valid" | "invalid"; validation_errors: string[]; prompt_version: string; model_used: string; standards_reference: LogDocument["standards_reference"] };
    return {
      generatedAt: new Date().toISOString(),
      raw: input,
      sections: res.sections,
      validation_status: res.validation_status,
      validation_errors: res.validation_errors,
      prompt_version: res.prompt_version,
      model_used: res.model_used,
      standards_reference: res.standards_reference,
    };
  } catch (err) {
    toFriendly(err);
  }
}