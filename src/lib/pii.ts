// Shared PII detector set. Used by the browser privacy gate AND by the
// aiGenerate server function, so both enforce exactly the same rules.

export type PiiCategory = "email" | "phone_zw" | "national_id_zw" | "student_code";

export const PII_PATTERNS: { kind: PiiCategory; re: RegExp }[] = [
  { kind: "email", re: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  // +263 7X XXX XXXX or 07X XXX XXXX (spaces/dashes optional)
  { kind: "phone_zw", re: /(?:\+263[\s-]?|\b0)7[1-9](?:[\s-]?\d){7}\b/g },
  // Zimbabwe national ID e.g. 63-123456A78, 63 1234567 A 78, 631234567a78 (letter any case)
  { kind: "national_id_zw", re: /\b\d{2}[\s-]?\d{6,7}[\s-]?[A-Za-z][\s-]?\d{2}\b/g },
  // Student / registration codes e.g. R123456A, H190123T
  { kind: "student_code", re: /\b[A-Z]\d{5,7}[A-Z]?\b/g },
];

export interface PiiFlag {
  kind: PiiCategory;
  start: number;
  end: number;
  match: string;
}

export function scanPii(text: string): PiiFlag[] {
  const flags: PiiFlag[] = [];
  for (const { kind, re } of PII_PATTERNS) {
    const r = new RegExp(re.source, re.flags);
    let m: RegExpExecArray | null;
    while ((m = r.exec(text)) !== null) {
      flags.push({ kind, start: m.index, end: m.index + m[0].length, match: m[0] });
    }
  }
  return flags.sort((a, b) => a.start - b.start);
}

/** Category names only — never the matched text. */
export function piiCategories(...texts: string[]): PiiCategory[] {
  const set = new Set<PiiCategory>();
  for (const t of texts) for (const f of scanPii(t ?? "")) set.add(f.kind);
  return [...set];
}

export function piiCounts(text: string): Record<PiiCategory, number> {
  const counts: Record<PiiCategory, number> = { email: 0, phone_zw: 0, national_id_zw: 0, student_code: 0 };
  for (const f of scanPii(text)) counts[f.kind]++;
  return counts;
}

export function scrubPii(text: string): string {
  let out = text;
  for (const { re } of PII_PATTERNS) out = out.replace(new RegExp(re.source, re.flags), "[REDACTED]");
  return out;
}
