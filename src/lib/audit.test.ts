import { describe, expect, it } from "vitest";
import { canonicalStringify, inspectAuditRecord, normaliseHash, storedLogMatches } from "./audit";
import { sha256Hex } from "./hash";

describe("public audit integrity", () => {
  const log = { sections: { header: "Faculty AI Governance Log", declaration: "Pilot only" }, generatedAt: "2026-12-10" };
  it("requires the full 64-character SHA-256 hash, accepting upper case", () => {
    expect(normaliseHash("A".repeat(64))).toBe("a".repeat(64));
    expect(normaliseHash("a".repeat(12))).toBeNull();
    expect(normaliseHash("g".repeat(64))).toBeNull();
  });
  it("sorts nested keys without changing array order", () => {
    expect(canonicalStringify({ b: { z: 2, a: 1 }, a: [2, 1] })).toBe('{"a":[2,1],"b":{"a":1,"z":2}}');
  });
  it("verifies downloaded content regardless of key order or whitespace", async () => {
    const hash = await sha256Hex(canonicalStringify(log));
    const reordered = { generatedAt: log.generatedAt, sections: { declaration: "Pilot only", header: "Faculty AI Governance Log" } };
    expect(await inspectAuditRecord(JSON.stringify({ format: "kudzidzis-audit-v1", document_hash: hash, log: reordered }, null, 2))).toEqual({ expected: hash, computed: hash, matches: true });
  });
  it("detects a changed log section", async () => {
    const hash = await sha256Hex(canonicalStringify(log));
    const result = await inspectAuditRecord(JSON.stringify({ format: "kudzidzis-audit-v1", document_hash: hash, log: { ...log, sections: { ...log.sections, declaration: "Approved" } } }));
    expect(result.matches).toBe(false);
    expect(await storedLogMatches({ ...log, generatedAt: "2026-12-11" }, hash)).toBe(false);
  });
  it("does not treat a PDF or arbitrary JSON as verifiable log content", async () => {
    await expect(inspectAuditRecord("%PDF-1.7")).rejects.toThrow("not valid JSON");
    await expect(inspectAuditRecord('{"document_hash":"abc"}')).rejects.toThrow("audit record");
  });
  it("limits local audit files to 2 MB", async () => {
    await expect(inspectAuditRecord("x".repeat(2 * 1024 * 1024 + 1))).rejects.toThrow("2 MB");
  });
});