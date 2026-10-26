import { describe, it, expect } from "vitest";
import { ScoringSchema, validateOutput } from "./aiSchemas";

const crit = (s: number) => ({ score: s, justification: "References the decision memo task." });
const good = {
  score: 70,
  criteria: { a: crit(14), b: crit(14), c: crit(14), d: crit(14), e: crit(14) },
  rationale: "Competent redesign with clear process evidence.",
};

describe("AI output validation", () => {
  it("accepts a well-formed score", () => {
    expect(validateOutput(ScoringSchema, JSON.stringify(good)).ok).toBe(true);
  });
  it("rejects a score of 100", () => {
    expect(validateOutput(ScoringSchema, JSON.stringify({ ...good, score: 100 })).ok).toBe(false);
  });
  it("rejects fewer than five criteria", () => {
    const { e, ...four } = good.criteria;
    void e;
    expect(validateOutput(ScoringSchema, JSON.stringify({ ...good, criteria: four })).ok).toBe(false);
  });
  it("rejects non-JSON text", () => {
    expect(validateOutput(ScoringSchema, "sorry, I cannot").ok).toBe(false);
  });
});
