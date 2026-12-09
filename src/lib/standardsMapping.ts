// ZNQF × ZIMCHE standards mapping table. Feeds governance log section 7 and
// the QA readiness check. Every row is 'pending' verification against the
// official ZNQF level descriptors and ZIMCHE framework: shown, never asserted.
import { ZIMCHE_ATTRIBUTES } from "./zimcheMapping";
import { sourceContext } from "./zimcheSource";

export type ZnqfLevel = 5 | 6 | 7 | 8 | 9 | 10;

export const ZNQF_LEVELS: Record<ZnqfLevel, { qualification: string; demand: string }> = {
  5: { qualification: "Certificate / National Certificate", demand: "apply known procedures to routine, well-defined problems" },
  6: { qualification: "Diploma / Higher National Diploma", demand: "select and apply methods to varied, partly defined problems" },
  7: { qualification: "Bachelor's degree", demand: "analyse, evaluate and apply theory to complex problems in context" },
  8: { qualification: "Bachelor's Honours / Postgraduate Diploma", demand: "critically evaluate evidence and justify independent professional judgement" },
  9: { qualification: "Master's degree", demand: "synthesise advanced knowledge and originate solutions to unfamiliar problems" },
  10: { qualification: "Doctorate", demand: "create new knowledge through original research" },
};

export const DEFAULT_ZNQF_LEVEL: ZnqfLevel = 7;

/** Reads a ZNQF level from free text like "Level 8", "ZNQF 7", "undergraduate". */
export function parseZnqfLevel(level: string | null | undefined): ZnqfLevel {
  const t = (level ?? "").toLowerCase();
  const n = Number(t.match(/\b(5|6|7|8|9|10)\b/)?.[1]);
  if (n >= 5 && n <= 10) return n as ZnqfLevel;
  if (/doctor|phd/.test(t)) return 10;
  if (/master|msc|mba/.test(t)) return 9;
  if (/honours|postgrad/.test(t)) return 8;
  if (/diploma|hnd/.test(t)) return 6;
  if (/certificate/.test(t)) return 5;
  return DEFAULT_ZNQF_LEVEL;
}

const EVIDENCE: Record<string, string> = {
  critical: "rubric criterion rewarding evaluation of AI output and alternatives",
  communication: "written or oral output for a named professional audience",
  ethics: "decision memo on responsible AI use and academic integrity",
  heritage: "task grounded in a Zimbabwean community, industry or NDS2 sector",
  research: "verification against Zimbabwean primary sources (ZIMRA, RBZ, ZIMSTAT)",
  digital: "prompts & outputs log showing deliberate tool use",
  teamwork: "group component with individual contribution evidence",
  entrepreneurship: "costed proposal or enterprise plan",
  community: "stakeholder or community-facing deliverable",
};

export type StandardsRow = {
  attributeId: string;
  attribute: string;
  core: boolean;
  znqfLevel: ZnqfLevel;
  expectation: string;
  evidence: string;
  verification: "pending";
};

export function standardsTable(level: ZnqfLevel): StandardsRow[] {
  const demand = ZNQF_LEVELS[level].demand;
  return ZIMCHE_ATTRIBUTES.map((a) => ({
    attributeId: a.id,
    attribute: a.name,
    core: a.core,
    znqfLevel: level,
    expectation: `At ZNQF Level ${level}, students ${demand} (${a.name.toLowerCase()}).`,
    evidence: EVIDENCE[a.id] ?? "a specific task or rubric criterion",
    verification: "pending",
  }));
}

/** Compact text form for the AI prompt context. */
export function standardsTableText(level: ZnqfLevel): string {
  return sourceContext() + "\nPilot capability table (not an official attribute list):\n" + standardsTable(level)
    .map((r) => `${r.attribute}${r.core ? " [CORE]" : ""} | ZNQF L${r.znqfLevel}: ${ZNQF_LEVELS[level].demand} | evidence: ${r.evidence}`)
    .join("\n");
}

/** Section 7 must state the ZNQF level, and that level must match the assessment's. */
export function znqfGaps(section7: string | null | undefined, level: ZnqfLevel): string[] {
  const t = section7 ?? "";
  const cited = [...t.matchAll(/ZNQF\s*(?:Level\s*)?L?(\d{1,2})/gi)].map((m) => Number(m[1]));
  if (cited.length === 0) return [`Section 7 does not state the ZNQF level (expected Level ${level}).`];
  const wrong = [...new Set(cited.filter((n) => n !== level))];
  return wrong.length ? [`Section 7 cites ZNQF Level ${wrong.join(", ")} but this assessment is Level ${level}.`] : [];
}
