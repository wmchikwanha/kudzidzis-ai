import { describe, it, expect } from "vitest";
import { zimcheGaps, cleanZimcheMapping } from "./zimcheMapping";

describe("ZIMCHE mapping gaps", () => {
  it("flags the placeholder as a gap", () => {
    expect(zimcheGaps("[LECTURER TO CONFIRM ATTRIBUTES]").length).toBeGreaterThan(0);
  });
  it("flags fewer than 3 mapped attributes", () => {
    expect(zimcheGaps("Critical thinking — policy audit task").length).toBe(1);
  });
  it("passes 3 attributes each tied to the assessment", () => {
    const t = "Critical thinking — policy audit task\nCommunication — executive brief\nEthics — decision memo";
    expect(zimcheGaps(t)).toEqual([]);
  });
  it("replaces an echoed template header with the placeholder", () => {
    expect(cleanZimcheMapping("Attribute — Where Addressed in This Assessment")).toBe("[LECTURER TO CONFIRM ATTRIBUTES]");
  });
});

describe("ZIMCHE mapping cleanup", () => {
  it("drops a stray placeholder line ahead of real attributes", () => {
    const t = "[LECTURER TO CONFIRM ATTRIBUTES]\nA — task one\nB — task two\nC — task three";
    expect(zimcheGaps(cleanZimcheMapping(t))).toEqual([]);
  });
});
