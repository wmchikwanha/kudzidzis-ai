// Client-side PII scanner for the anonymisation gate.
// Never runs on the server; the AI pipeline must not receive text until this
// passes.

export type FlagKind = "email" | "phone_zw" | "national_id_zw" | "student_code";

export interface Flag {
  kind: FlagKind;
  start: number;
  end: number;
  match: string;
}

const PATTERNS: { kind: FlagKind; re: RegExp }[] = [
  { kind: "email", re: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  // +263 7X XXX XXXX or 07X XXX XXXX  (allow spaces/dashes)
  { kind: "phone_zw", re: /(?:\+263[\s-]?|0)7[1-9](?:[\s-]?\d){7,8}/g },
  // Zimbabwe national ID: 63-1234567X12 style
  { kind: "national_id_zw", re: /\b\d{2}-\d{6,7}[A-Z]\d{2}\b/g },
  // Long alphanumeric code that looks like a student ID (e.g. R123456A, H190123T)
  { kind: "student_code", re: /\b[A-Z]\d{5,7}[A-Z]?\b/g },
];

export function scanText(text: string): Flag[] {
  const flags: Flag[] = [];
  for (const { kind, re } of PATTERNS) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      flags.push({ kind, start: m.index, end: m.index + m[0].length, match: m[0] });
    }
  }
  return flags.sort((a, b) => a.start - b.start);
}

export function redact(text: string, flag: Flag): string {
  return text.slice(0, flag.start) + "[REDACTED]" + text.slice(flag.end);
}

export const FLAG_LABELS: Record<FlagKind, string> = {
  email: "Email address",
  phone_zw: "Zimbabwe phone number",
  national_id_zw: "National ID",
  student_code: "Possible student ID",
};

// What the lecturer should actually do about each kind of detection.
export const FLAG_ACTIONS: Record<FlagKind, string> = {
  email: "Remove the address, or replace it with a role such as “the course coordinator”.",
  phone_zw: "Remove the number. If students need a contact, name the department instead.",
  national_id_zw: "Remove the national ID entirely — it must never reach an AI service.",
  student_code: "Remove the registration number, or replace it with “Student A”.",
};

export const CHECKLIST_KINDS: FlagKind[] = [
  "student_code",
  "national_id_zw",
  "phone_zw",
  "email",
];