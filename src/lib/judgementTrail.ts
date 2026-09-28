// The Judgement Trail Pack (Process Evidence Kit).
// The core novelty of v2: instead of trying to detect AI text, the assessment
// asks the student to evidence their own judgement. Each artefact maps to a
// named capability, ships with a one-page student template, and carries a
// marker-facing note on what good looks like.

import type { VariantKind } from "./aiProvider";

export interface TrailArtefact {
  id: string;
  name: string;
  evidences: string;
  whatStudentSubmits: string;
  markerNote: string;
  template: string;
}

export const TRAIL_ARTEFACTS: TrailArtefact[] = [
  {
    id: "draft_history",
    name: "Draft history",
    evidences: "Metacognitive regulation — how the work improved and why",
    whatStudentSubmits:
      "At least three dated versions of the work (photos of handwritten pages are acceptable), each with one line saying what changed and why.",
    markerNote:
      "Good work shows direction: early drafts are rougher, later ones respond to a specific problem the student names. Identical drafts with cosmetic edits are a flag, not proof of misconduct — ask in the oral check.",
    template: `JUDGEMENT TRAIL — DRAFT HISTORY
Module: ______________________   Assessment: ______________________
Student registration number: ______________________

Draft 1  Date: __________
What this draft contains:
What I was unsure about:

Draft 2  Date: __________
What I changed since Draft 1:
Why I changed it:

Draft 3 (final)  Date: __________
What I changed since Draft 2:
Why I changed it:

Attach or photograph each draft and number the pages.`,
  },
  {
    id: "ai_log",
    name: "AI prompts & outputs log",
    evidences: "Evaluative judgement of AI output",
    whatStudentSubmits:
      "Every prompt that mattered, a short extract of what came back, and a decision: accepted, edited, or rejected — with the reason.",
    markerNote:
      "Good work rejects or corrects AI output at least once, with a stated reason grounded in a source, the module content, or the Zimbabwean context. 'All accepted' is weak evidence of judgement.",
    template: `JUDGEMENT TRAIL — AI PROMPTS & OUTPUTS LOG
Module: ______________________   Assessment: ______________________
Tools used (name and version): ______________________

Entry 1
Prompt I gave:
What came back (short extract):
My decision:  [ ] accepted  [ ] edited  [ ] rejected
Why:
What I checked it against (source):

Entry 2
Prompt I gave:
What came back (short extract):
My decision:  [ ] accepted  [ ] edited  [ ] rejected
Why:
What I checked it against (source):

(Copy the block for each further entry. If you used no AI tool, write "No AI tool used" and sign.)

Signed: ______________________   Date: __________`,
  },
  {
    id: "decision_memo",
    name: "Decision memo",
    evidences: "Critical thinking and ethical reasoning",
    whatStudentSubmits:
      "One page: what approaches were tried, what was kept, what was discarded, and why — including any judgement call about the responsible use of AI.",
    markerNote:
      "Good work names a trade-off and defends a choice, rather than describing the process. Look for reasoning the student could repeat aloud.",
    template: `JUDGEMENT TRAIL — DECISION MEMO (one page)
Module: ______________________   Assessment: ______________________

1. The approaches I considered:
2. What I kept, and why:
3. What I discarded, and why:
4. The hardest judgement call in this work, and how I settled it:
5. Where I used AI, and why that use was appropriate for this task:

Signed: ______________________   Date: __________`,
  },
  {
    id: "feedback_response",
    name: "Feedback-response note",
    evidences: "Learning from feedback — closing the loop",
    whatStudentSubmits:
      "A short note listing the feedback received (from the lecturer, a tutor, or a peer), what was done about each point, and what was deliberately not changed.",
    markerNote:
      "Good work shows at least one point acted on specifically, and can justify anything left unchanged. This is the cheapest artefact to mark — scan it first.",
    template: `JUDGEMENT TRAIL — FEEDBACK-RESPONSE NOTE
Module: ______________________   Assessment: ______________________
Feedback received from: ______________________   Date: __________

Feedback point 1:
What I did about it:

Feedback point 2:
What I did about it:

A point I chose not to act on, and why:

Signed: ______________________   Date: __________`,
  },
];

// Which artefacts carry the most weight for each stance. All four are
// specified for every variant; the emphasis differs.
export const TRAIL_EMPHASIS: Record<VariantKind, { headline: string; primary: string[] }> = {
  ai_assisted: {
    headline: "AI use is open, so the prompts log and the decision memo carry the marks.",
    primary: ["ai_log", "decision_memo"],
  },
  ai_limited: {
    headline: "AI is permitted only in named steps, so the log must show where it stopped.",
    primary: ["ai_log", "draft_history"],
  },
  ai_resistant: {
    headline: "The work is done in person or in the field, so drafts and the memo underwrite the oral check.",
    primary: ["draft_history", "decision_memo"],
  },
};

export function trailPackMarkdown(variant: VariantKind, assessmentTitle: string): string {
  const e = TRAIL_EMPHASIS[variant];
  const lines: string[] = [
    `# Judgement Trail Pack — ${assessmentTitle}`,
    "",
    "Submit these four items with your final work. They are marked as evidence of your judgement.",
    "",
    `Emphasis for this version: ${e.headline}`,
    "",
  ];
  for (const a of TRAIL_ARTEFACTS) {
    lines.push(`## ${a.name}${e.primary.includes(a.id) ? " (weighted)" : ""}`);
    lines.push(`Evidences: ${a.evidences}`);
    lines.push(`What to submit: ${a.whatStudentSubmits}`);
    lines.push("");
    lines.push("Template:");
    lines.push("");
    lines.push(a.template);
    lines.push("");
    lines.push(`Marker note: ${a.markerNote}`);
    lines.push("");
  }
  return lines.join("\n");
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
