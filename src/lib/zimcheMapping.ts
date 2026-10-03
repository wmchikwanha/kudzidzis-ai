// Checks the ZIMCHE Graduate Attributes mapping (log section 7) for gaps.
// A complete mapping has at least MIN_LINES lines of the form
// "Attribute — where addressed", with no placeholders or template echoes.
export const MIN_ZIMCHE_LINES = 3;
const PLACEHOLDER = "[LECTURER TO CONFIRM ATTRIBUTES]";

export function zimcheGaps(text: string | null | undefined): string[] {
  const t = (text ?? "").trim();
  if (!t || t === PLACEHOLDER) return ["No graduate attributes were mapped."];
  const gaps: string[] = [];
  if (/\[LECTURER TO CONFIRM/i.test(t)) gaps.push("Mapping still contains a 'lecturer to confirm' placeholder.");
  if (/Where Addressed in This Assessment/i.test(t)) gaps.push("Mapping echoes the template header instead of real content.");
  const lines = t.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const paired = lines.filter((l) => /\s[—–-]\s/.test(l) && l.split(/\s[—–-]\s/)[1]?.trim().length > 5);
  if (paired.length < MIN_ZIMCHE_LINES)
    gaps.push(`Only ${paired.length} attribute(s) linked to a specific part of the assessment; at least ${MIN_ZIMCHE_LINES} expected.`);
  return gaps;
}

export function cleanZimcheMapping(raw: unknown): string {
  const t = typeof raw === "string" ? raw.trim() : "";
  if (!t || /^<.*>$/s.test(t) || /Where Addressed in This Assessment/i.test(t)) return PLACEHOLDER;
  // Drop stray placeholder lines when real mapping lines are also present.
  const lines = t.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const real = lines.filter((l) => !/\[LECTURER TO CONFIRM/i.test(l));
  return real.length > 0 ? real.join("\n") : PLACEHOLDER;
}
