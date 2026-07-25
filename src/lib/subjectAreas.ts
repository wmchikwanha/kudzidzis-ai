import type { Database } from "@/integrations/supabase/types";

export type SubjectArea = Database["public"]["Enums"]["subject_area"];

export const SUBJECT_AREAS: { value: SubjectArea; label: string }[] = [
  { value: "economics_business", label: "Economics & Business" },
  { value: "sciences", label: "Sciences" },
  { value: "engineering", label: "Engineering" },
  { value: "humanities_law", label: "Humanities & Law" },
  { value: "health_sciences", label: "Health Sciences" },
  { value: "education", label: "Education" },
  { value: "agriculture", label: "Agriculture" },
  { value: "computing", label: "Computing" },
  { value: "other", label: "Other" },
];

export function subjectLabel(v: SubjectArea): string {
  return SUBJECT_AREAS.find((s) => s.value === v)?.label ?? v;
}