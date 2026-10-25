import { describe, it, expect } from "vitest";
import { piiCategories, scrubPii } from "./pii";

describe("shared PII detectors", () => {
  it.each([
    ["email", "contact t.moyo@uz.ac.zw now"],
    ["phone_zw", "call +263 77 123 4567"],
    ["phone_zw", "call 0771234567"],
    ["phone_zw", "call 077-123-4567"],
    ["national_id_zw", "ID 63-123456A78"],
    ["national_id_zw", "ID 63 1234567 A 78"],
    ["national_id_zw", "ID 63-123456a78"],
    ["student_code", "student R123456A"],
  ])("flags %s in %s", (cat, text) => {
    expect(piiCategories(text)).toContain(cat);
  });

  it.each(["Explain IAS 21 for a ZIMRA importer.", "Inflation was 47% in 2024.", "Answer Q3 in 500 words."])(
    "does not flag clean text: %s",
    (text) => expect(piiCategories(text)).toEqual([]),
  );

  it("scrub removes every category", () => {
    expect(piiCategories(scrubPii("R123456A 0771234567 a@b.co 63-123456A78"))).toEqual([]);
  });
});
