// THE ONE AI CHOKE POINT.
// No component may call an AI API directly. Swap the implementation to a real
// backend later without touching any page code.
import { AI_CONFIG, SAMPLE_TAG } from "./aiConfig";

export type VariantKind = "ai_assisted" | "ai_limited" | "ai_resistant";

export interface RedesignInput {
  originalText: string;
  subjectArea: string;
  courseCode?: string;
  title: string;
}

export interface VariantResult {
  variant: VariantKind;
  content_markdown: string;
  alignment_score: number;
  alignment_rationale: string;
  generation_ms: number;
  model_used: string;
}

export type VariantSet = VariantResult[];

export interface AlignmentScore {
  score: number;
  rationale: string;
}

export interface LogInput {
  assessmentTitle: string;
  courseCode?: string;
  subjectArea: string;
  originalText: string;
  variants: VariantResult[];
  lecturer: { fullName?: string | null; institution?: string | null; department?: string | null };
}

export interface LogDocument {
  generatedAt: string;
  sections: {
    header: string;
    lecturer: string;
    originalAssessment: string;
    redesignRationale: string;
    aiToolsConsidered: string;
    pedagogicalJustification: string;
    workforceAlignment: string;
  };
  raw: LogInput;
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function sampleVariant(kind: VariantKind, input: RedesignInput): VariantResult {
  const map: Record<VariantKind, { title: string; score: number; rationale: string; body: string }> = {
    ai_assisted: {
      title: "AI-Assisted Variant",
      score: 82,
      rationale:
        "Assesses critical evaluation of AI outputs, source verification, and synthesis — high-signal skills for AI-enabled workplaces.",
      body: `${SAMPLE_TAG}\n\n## Task (AI-Assisted)\n\nStudents will use an AI assistant of their choice (ChatGPT, Gemini, Claude) to draft an initial response to the prompt below, then critically evaluate, correct, and extend the AI's output.\n\n### Prompt\n\n${input.title} — students may consult AI freely.\n\n### Deliverables\n1. Verbatim AI transcript (appendix).\n2. Annotated critique identifying at least three factual, contextual, or reasoning errors.\n3. Final polished response with citations to primary sources.\n\n### Rubric weightings\n- Verification & source integrity — 40%\n- Depth of critique — 30%\n- Synthesis quality — 20%\n- Local contextualisation — 10%`,
    },
    ai_limited: {
      title: "AI-Limited Variant",
      score: 71,
      rationale:
        "Balances practice-with-AI against demonstration of unaided reasoning, mirroring workplaces with policy-bound AI use.",
      body: `${SAMPLE_TAG}\n\n## Task (AI-Limited)\n\nThis assessment has two parts. Part A allows AI. Part B does not.\n\n### Part A — Open (AI permitted, take-home, 3 days)\nProduce a written brief responding to: ${input.title}.\n\n### Part B — Controlled (no AI, in-venue, 60 minutes)\nWithout notes or devices, defend and extend your Part A brief in response to two examiner probes.\n\n### Integrity controls\n- Part A submissions include an AI-use declaration.\n- Part B is invigilated.\n- Marks: 50 / 50 split.`,
    },
    ai_resistant: {
      title: "AI-Resistant Variant",
      score: 76,
      rationale:
        "Experiential and performance-based; AI cannot substitute for embodied practice, live judgement, or local fieldwork.",
      body: `${SAMPLE_TAG}\n\n## Task (AI-Resistant)\n\nA structurally AI-irrelevant format: oral defence with local fieldwork.\n\n### Steps\n1. Conduct a 30-minute in-person interview or site observation locally relevant to your programme.\n2. Present findings in a 10-minute oral defence to a panel.\n3. Respond to unseen follow-up questions from the panel.\n\n### Evidence required\n- Field notes (handwritten, photographed).\n- Signed presence confirmation from interviewee / site supervisor.\n\n### Rubric\n- Live reasoning quality — 50%\n- Evidence of primary engagement — 30%\n- Communication — 20%`,
    },
  };
  const m = map[kind];
  return {
    variant: kind,
    content_markdown: m.body,
    alignment_score: m.score,
    alignment_rationale: m.rationale,
    generation_ms: 900 + Math.floor(Math.random() * 700),
    model_used: `stub:${AI_CONFIG.model}`,
  };
}

export async function generateAssessmentVariants(input: RedesignInput): Promise<VariantSet> {
  await delay(1200);
  return [sampleVariant("ai_assisted", input), sampleVariant("ai_limited", input), sampleVariant("ai_resistant", input)];
}

export async function generateWorkforceAlignment(_assessmentText: string, _variantText: string): Promise<AlignmentScore> {
  await delay(300);
  return { score: 70 + Math.floor(Math.random() * 20), rationale: `${SAMPLE_TAG} Alignment stub.` };
}

export async function generateGovernanceLog(input: LogInput): Promise<LogDocument> {
  await delay(500);
  return {
    generatedAt: new Date().toISOString(),
    raw: input,
    sections: {
      header: "Faculty AI Governance Log",
      lecturer: `${input.lecturer.fullName ?? "—"}, ${input.lecturer.department ?? "—"}, ${input.lecturer.institution ?? "—"}`,
      originalAssessment: input.originalText,
      redesignRationale: `${SAMPLE_TAG} Three variants were produced to preserve learning outcomes under different AI-use regimes: an AI-Assisted variant (foregrounds critical evaluation), an AI-Limited variant (split open/closed conditions), and an AI-Resistant variant (experiential/oral).`,
      aiToolsConsidered: `${SAMPLE_TAG} General-purpose LLM assistants (ChatGPT, Gemini, Claude). No student data was disclosed to any tool; anonymisation gate enforced prior to any generation.`,
      pedagogicalJustification: `${SAMPLE_TAG} The three-variant design lets the lecturer choose the format best matched to the module's intended learning outcomes and to programme-level AI policy, without abandoning assessment validity.`,
      workforceAlignment: `${SAMPLE_TAG} Variants prioritise skills documented as high-demand in AI-enabled workplaces: verification, synthesis, judgement under policy, and embodied practice.`,
    },
  };
}