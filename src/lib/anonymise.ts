// Client-side PII scanner for the anonymisation gate.
// Never runs on the server; the AI pipeline must not receive text until this
// passes.

import { scanPii, type PiiCategory, type PiiFlag } from "./pii";

export type FlagKind = PiiCategory;
export type Flag = PiiFlag;

export function scanText(text: string): Flag[] {
  return scanPii(text);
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