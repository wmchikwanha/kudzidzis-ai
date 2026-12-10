import { describe, expect, it } from "vitest";
import {
  APPROVED_ATTRIBUTE_SOURCE_AVAILABLE,
  ZIMCHE_SOURCE,
  ZIMCHE_QA_STANDARDS,
  formalClearanceGaps,
  pilotExportGaps,
  sourceReadinessGaps,
} from "./zimcheSource";
import { coveredAttributes, zimcheGaps } from "./zimcheMapping";

describe("official ZIMCHE source boundary", () => {
  it("keeps the official 17 QA standards separate from graduate attributes", () => {
    expect(ZIMCHE_QA_STANDARDS).toHaveLength(17);
    expect(ZIMCHE_QA_STANDARDS[11]).toBe("Student Assessment");
    expect(ZIMCHE_SOURCE.attributeListVerified).toBe(false);
  });
  it("records that no approved attribute document is held", () => {
    expect(APPROVED_ATTRIBUTE_SOURCE_AVAILABLE).toBe(false);
  });
  it("never clears formal readiness with a current but unverified source", () => {
    expect(formalClearanceGaps(ZIMCHE_SOURCE)).toHaveLength(1);
  });
  it("blocks a pilot export when the log predates the source review", () => {
    expect(pilotExportGaps(undefined)).toHaveLength(1);
    expect(pilotExportGaps(ZIMCHE_SOURCE)).toHaveLength(0);
  });
  it("keeps the standing attribute-source limitation out of the pilot gaps", () => {
    expect(pilotExportGaps(ZIMCHE_SOURCE).join(" ")).not.toContain("graduate-attribute list");
  });
  it("requires regeneration of old source-free logs for both tiers", () => {
    expect(formalClearanceGaps(undefined)).toHaveLength(2);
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
