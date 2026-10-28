// ZIMCHE Graduate Attributes: canonical list, coverage matching and gap checks
// for governance log section 7. The attribute list is a working set aligned to
// ZIMCHE / Education 5.0 language and must be [VERIFY]-checked against the
// current ZIMCHE framework before formal filing.
export const MIN_ZIMCHE_LINES = 3;
const PLACEHOLDER = "[LECTURER TO CONFIRM ATTRIBUTES]";

export type ZimcheAttribute = {
  id: string;
  name: string;
  core: boolean;
  keywords: RegExp;
};

export const ZIMCHE_ATTRIBUTES: ZimcheAttribute[] = [
  { id: "critical", name: "Critical thinking and problem solving", core: true, keywords: /critical thinking|problem[- ]solving|analytical/i },
  { id: "communication", name: "Communication", core: true, keywords: /communicat/i },
  { id: "ethics", name: "Ethical and professional conduct", core: true, keywords: /ethic|professional conduct|integrity/i },
  { id: "heritage", name: "Heritage-based innovation and industrialisation (Education 5.0)", core: true, keywords: /heritage|education 5\.0|innovation|industriali[sz]ation/i },
  { id: "research", name: "Research and information literacy", core: false, keywords: /research|information literacy/i },
  { id: "digital", name: "Digital literacy", core: false, keywords: /digital|technolog/i },
  { id: "teamwork", name: "Teamwork and collaboration", core: false, keywords: /team|collaborat/i },
  { id: "entrepreneurship", name: "Entrepreneurship and enterprise", core: false, keywords: /entrepreneur|enterprise/i },
  { id: "community", name: "Community engagement and social responsibility", core: false, keywords: /community|social responsib|citizenship/i },
];

function mappingLines(text: string): string[] {
  return text
    .split(/\n+/)
    .map((l) => l.trim().replace(/^[-*•]\s*/, ""))
    .filter((l) => l && !/\[LECTURER TO CONFIRM/i.test(l));
}

// Attribute lines only: the ZNQF level header line is handled by standardsMapping.
function attributeLines(text: string): string[] {
  return mappingLines(text).filter((l) => !/^ZNQF\b/i.test(l));
}

function attributeOf(line: string): string {
  return line.split(/\s[—–-]\s/)[0] ?? "";
}

/** Ids of attributes a mapping covers (matched on the attribute part of each line). */
export function coveredAttributes(text: string | null | undefined): Set<string> {
  const ids = new Set<string>();
  for (const line of attributeLines(text ?? "")) {
    const attr = attributeOf(line);
    for (const a of ZIMCHE_ATTRIBUTES) if (a.keywords.test(attr)) ids.add(a.id);
  }
  return ids;
}

export function zimcheGaps(text: string | null | undefined): string[] {
  const t = (text ?? "").trim();
  if (!t || t === PLACEHOLDER) return ["No graduate attributes were mapped."];
  const gaps: string[] = [];
  if (/\[LECTURER TO CONFIRM/i.test(t)) gaps.push("Mapping still contains a 'lecturer to confirm' placeholder.");
  if (/Where Addressed in This Assessment/i.test(t)) gaps.push("Mapping echoes the template header instead of real content.");
  const lines = attributeLines(t);
  const paired = lines.filter((l) => /\s[—–-]\s/.test(l) && l.split(/\s[—–-]\s/)[1]?.trim().length > 5);
  if (paired.length < MIN_ZIMCHE_LINES)
    gaps.push(`Only ${paired.length} attribute(s) linked to a specific part of the assessment; at least ${MIN_ZIMCHE_LINES} expected.`);
  const unknown = paired
    .map(attributeOf)
    .filter((attr) => !ZIMCHE_ATTRIBUTES.some((a) => a.keywords.test(attr)));
  if (unknown.length) gaps.push(`Not a recognised graduate attribute: ${unknown.join("; ")}.`);
  const covered = coveredAttributes(t);
  const missingCore = ZIMCHE_ATTRIBUTES.filter((a) => a.core && !covered.has(a.id)).map((a) => a.name);
  if (missingCore.length) gaps.push(`Core attribute(s) missing: ${missingCore.join("; ")}.`);
  return gaps;
}

export function cleanZimcheMapping(raw: unknown): string {
  const t = typeof raw === "string" ? raw.trim() : "";
  if (!t || /^<.*>$/s.test(t) || /Where Addressed in This Assessment/i.test(t)) return PLACEHOLDER;
  const real = mappingLines(t);
  return real.length > 0 ? real.join("\n") : PLACEHOLDER;
}
