import { sha256Hex } from "@/lib/hash";

export const MAX_AUDIT_BYTES = 2 * 1024 * 1024;

// Matches the canonicalisation previously used on the governance log page.
export function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    const encoded = JSON.stringify(value);
    if (encoded === undefined) throw new Error("Unsupported JSON value.");
    return encoded;
  }
  if (Array.isArray(value)) return "[" + value.map(canonicalStringify).join(",") + "]";
  const object = value as Record<string, unknown>;
  return "{" + Object.keys(object).sort().map((key) => JSON.stringify(key) + ":" + canonicalStringify(object[key])).join(",") + "}";
}

export function normaliseHash(value: string): string | null {
  const hash = value.trim().toLowerCase();
  return /^[a-f0-9]{64}$/.test(hash) ? hash : null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export async function inspectAuditRecord(text: string) {
  if (new TextEncoder().encode(text).length > MAX_AUDIT_BYTES) throw new Error("Audit records must be no larger than 2 MB.");
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error("This file is not valid JSON. Use the downloaded audit record, not the PDF."); }
  if (!isObject(parsed) || parsed['format'] !== "kudzidzis-audit-v1" || !isObject(parsed['log'])) {
    throw new Error("Choose a KudzidzisAI audit record downloaded with the Governance Log.");
  }
  const expected = typeof parsed['document_hash'] === "string" ? normaliseHash(parsed['document_hash']) : null;
  if (!expected) throw new Error("The audit record must contain a complete SHA-256 fingerprint.");
  const computed = await sha256Hex(canonicalStringify(parsed['log']));
  return { expected, computed, matches: computed === expected };
}

export async function storedLogMatches(log: unknown, hash: string) {
  return (await sha256Hex(canonicalStringify(log))) === hash;
}

export type AuditLookupResult =
  | { status: "not_found" | "unavailable" | "integrity_mismatch" }
  | { status: "matched"; version: "current" | "superseded"; validation: "valid" | "invalid" | "legacy" | "unvalidated" };