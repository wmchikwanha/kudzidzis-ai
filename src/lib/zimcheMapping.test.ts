import { describe, it, expect } from "vitest";
import { zimcheGaps, cleanZimcheMapping, coveredAttributes } from "./zimcheMapping";

const FULL =
  "Critical thinking — policy audit task\nCommunication — executive brief\nEthical conduct — decision memo\nHeritage-based innovation (Education 5.0) — local enterprise case";

describe("ZIMCHE mapping gaps", () => {
  it("flags the placeholder as a gap", () => {
    expect(zimcheGaps("[LECTURER TO CONFIRM ATTRIBUTES]").length).toBeGreaterThan(0);
  });
  it("flags fewer than 3 mapped attributes", () => {
    expect(zimcheGaps("Critical thinking — policy audit task").some((g) => g.startsWith("Only 1"))).toBe(true);
  });
  it("passes when all four core attributes are mapped", () => {
    expect(zimcheGaps(FULL)).toEqual([]);
  });
  it("flags a missing Education 5.0 attribute", () => {
    const t = "Critical thinking — audit\nCommunication — memo\nEthics — IMTT strategies\nDigital literacy — trail pack";
    expect(zimcheGaps(t).some((g) => g.includes("Education 5.0"))).toBe(true);
  });
  it("flags an unrecognised attribute name", () => {
    expect(zimcheGaps(FULL + "\nSwimming ability — pool test").some((g) => g.includes("Swimming"))).toBe(true);
  });
  it("replaces an echoed template header with the placeholder", () => {
    expect(cleanZimcheMapping("Attribute — Where Addressed in This Assessment")).toBe("[LECTURER TO CONFIRM ATTRIBUTES]");
  });
  it("drops a stray placeholder line ahead of real attributes", () => {
    expect(zimcheGaps(cleanZimcheMapping("[LECTURER TO CONFIRM ATTRIBUTES]\n" + FULL))).toEqual([]);
  });
  it("counts coverage per attribute", () => {
    expect(coveredAttributes(FULL).size).toBe(4);
  });
});
