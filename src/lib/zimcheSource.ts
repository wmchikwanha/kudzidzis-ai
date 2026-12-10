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

// Business fact recorded 2026-12-10: the lecturer holds no approved ZIMCHE or
// institution/programme graduate-attribute document, so formal clearance cannot
// be granted from inside this tool. It stays unavailable until one is supplied.
export const APPROVED_ATTRIBUTE_SOURCE_AVAILABLE = false;

export const APPROVED_ATTRIBUTE_SOURCE_WHERE =
  "Ask your institution's quality-assurance office for the approved graduate-attribute list for the programme, or take it from the programme's ZIMCHE accreditation report.";

// Exact names and numbering from the document's official index (pp. 1–2).
// Body headings have numbering inconsistencies: cite named sections and pages.
export const ZIMCHE_QA_STANDARDS = [
  "Vision, Mission, Values and Culture",
  "Governance",
  "Leadership and Strategic Management",
  "Academic Staff and Human Resources Management",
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

// A log generated before the source review cannot be used for either tier:
// its section 7 was written without the current source reference.
function staleLogGap(reference: unknown): string[] {
  if (!reference || typeof reference !== "object" || !("version" in reference) || reference.version !== ZIMCHE_SOURCE.version) {
    return ["This log predates the source review; regenerate section 7 with the current source reference."];
  }
  return [];
}

// Gaps that stop a pilot export: only things the lecturer can fix now.
export function pilotExportGaps(reference: unknown): string[] {
  return staleLogGap(reference);
}

// Gaps that stop formal (institutional) clearance: the standing limitation
// plus anything a pilot export would also require.
export function formalClearanceGaps(reference: unknown): string[] {
  const gaps: string[] = [
    ZIMCHE_SOURCE.limitation +
      " No approved institution/programme attribute document is held, so formal clearance is unavailable.",
  ];
  return gaps.concat(staleLogGap(reference));
}

// Kept as the formal-clearance view for existing callers.
export function sourceReadinessGaps(reference: unknown): string[] {
  return formalClearanceGaps(reference);
}

export function sourceContext(): string {
  return `${ZIMCHE_SOURCE.title}, ${ZIMCHE_SOURCE.edition}; ${ZIMCHE_SOURCE.url}; pages ${ZIMCHE_SOURCE.pages}.\nCurriculum Design, Monitoring and Evaluation requires documented expected learning outcomes and the correct national qualifications level. Student Assessment requires assessment aligned to intended learning outcomes. These are QA requirements, not a graduate-attribute list.\n${ZIMCHE_SOURCE.limitation}`;
}
