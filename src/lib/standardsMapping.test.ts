import { describe, it, expect } from "vitest";
import { parseZnqfLevel, standardsTable, znqfGaps } from "./standardsMapping";

describe("ZNQF × ZIMCHE mapping", () => {
  it("defaults to Level 7 for undergraduate work", () => {
    expect(parseZnqfLevel("undergraduate")).toBe(7);
  });
  it("reads explicit and named levels", () => {
    expect(parseZnqfLevel("ZNQF Level 8")).toBe(8);
    expect(parseZnqfLevel("Master's")).toBe(9);
  });
  it("covers all nine attributes, four core", () => {
    const t = standardsTable(7);
    expect(t).toHaveLength(9);
    expect(t.filter((r) => r.core)).toHaveLength(4);
  });
  it("flags a missing ZNQF level", () => {
    expect(znqfGaps("Communication — report", 7)).toHaveLength(1);
  });
  it("flags a mismatched ZNQF level", () => {
    expect(znqfGaps("ZNQF Level 9: Communication — report", 7)).toHaveLength(1);
  });
  it("passes a matching level", () => {
    expect(znqfGaps("ZNQF Level 7\nCommunication — report", 7)).toEqual([]);
  });
});
