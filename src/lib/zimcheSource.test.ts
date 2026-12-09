import { describe, expect, it } from "vitest";
import { ZIMCHE_SOURCE, ZIMCHE_QA_STANDARDS, sourceReadinessGaps } from "./zimcheSource";
import { coveredAttributes, zimcheGaps } from "./zimcheMapping";

describe("official ZIMCHE source boundary", () => {
  it("keeps the official 17 QA standards separate from graduate attributes", () => {
    expect(ZIMCHE_QA_STANDARDS).toHaveLength(17);
    expect(ZIMCHE_QA_STANDARDS[11]).toBe("Student Assessment");
    expect(ZIMCHE_SOURCE.attributeListVerified).toBe(false);
  });
  it("cannot clear formal readiness with a current but unverified source", () => {
    expect(sourceReadinessGaps(ZIMCHE_SOURCE)).toHaveLength(1);
  });
  it("requires regeneration of old source-free logs", () => {
    expect(sourceReadinessGaps(undefined)).toHaveLength(2);
  });
  it("does not count an attribute name without evidence", () => {
    expect(coveredAttributes("Communication").size).toBe(0);
  });
  it("does not count missing or placeholder evidence", () => {
    expect(coveredAttributes("Communication — not evidenced\nDigital literacy — [VERIFY: evidence needed]").size).toBe(0);
  });
  it("does not count repeated lines as distinct coverage", () => {
    const text = Array(4).fill("Communication — written executive brief").join("\n");
    expect(zimcheGaps(text).some((g) => g.startsWith("Only 1"))).toBe(true);
  });
  it("does not count capability keywords appearing only in evidence", () => {
    expect(coveredAttributes("Unsupported attribute — critical thinking in the memo").size).toBe(0);
  });
  it("ignores the official source and level headers", () => {
    expect(coveredAttributes("Source: Communication\nSource status: unverified\nZNQF Level 7 — Bachelor\nCommunication — written executive brief").size).toBe(1);
  });
});