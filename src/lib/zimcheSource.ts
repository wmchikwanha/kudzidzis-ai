// Official QA standards are not a nationwide graduate-attribute taxonomy.
// Keep provenance separate from the pilot capability list and AI-generated text.
export const ZIMCHE_SOURCE = {
  version: "zimche-qa-october-2022-reviewed-2026-12-10",
  title: "Quality Assurance Standards for Higher Education",
  edition: "Revised October 2022",
  url: "https://zimche.ac.zw/wp-content/uploads/2026/03/ZIMCHE-STANDARDS-Final-REVISED-Version-OCTOBER-2022-Copy.pdf",
  pages: "1–2 (official index); 17–21 (curriculum, teaching and assessment)",
  checkedOn: "2026-12-10",
  attributeListVerified: false,
  limitation: "A national ZIMCHE graduate-attribute list has not been verified. The nine pilot capabilities are not an official ZIMCHE list.",
} as const;

// Exact names and numbering from the document's official index (pp. 1–2).
// Body headings have numbering inconsistencies: cite named sections and pages.
export const ZIMCHE_QA_STANDARDS = [
  "Vision, Mission, Values and Culture",
  "Governance",
  "Leadership and Strategic Management",
  "Human Resources Management",
  "Physical Facilities and Infrastructure",
  "Financial Resource Management",
  "External Relations, Partnerships, Networks and Internationalisation",
  "Internal Quality Assurance",
  "Student Recruitment and Admission",
  "Curriculum Design, Monitoring and Evaluation",
  "Teaching and Learning",
  "Student Assessment",
  "Research, Innovation, Industrialisation and Intellectual Property",
  "Student Services and Support",
  "Community Service, Outreach and Engagement",
  "Public Communication",
  "Management of Information and Data",
] as const;

export function sourceReadinessGaps(reference: unknown): string[] {
  const gaps: string[] = [ZIMCHE_SOURCE.limitation + " Supply the approved institution/programme attribute document before formal clearance."];
  if (!reference || typeof reference !== "object" || !("version" in reference) || reference.version !== ZIMCHE_SOURCE.version) {
    gaps.push("This log predates the source review; regenerate section 7 with the current source reference.");
  }
  return gaps;
}

export function sourceContext(): string {
  return `${ZIMCHE_SOURCE.title}, ${ZIMCHE_SOURCE.edition}; ${ZIMCHE_SOURCE.url}; pages ${ZIMCHE_SOURCE.pages}.\nCurriculum Design, Monitoring and Evaluation requires documented expected learning outcomes and the correct national qualifications level. Student Assessment requires assessment aligned to intended learning outcomes. These are QA requirements, not a graduate-attribute list.\n${ZIMCHE_SOURCE.limitation}`;
}