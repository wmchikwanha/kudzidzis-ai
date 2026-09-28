import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & glossary — KudzidzisAI" },
      {
        name: "description",
        content:
          "A two-minute walkthrough of the six steps — Set, Clear, Assay, Judge, File, Share — plus a glossary of Zimbabwean assessment terms.",
      },
      { property: "og:title", content: "Help & glossary — KudzidzisAI" },
      {
        property: "og:description",
        content:
          "How to redesign an assessment in six steps, and what CAT, ZNQF level and industrial attachment mean in KudzidzisAI.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Help,
});

const RAIL = [
  {
    verb: "Set",
    formal: "Capture",
    what: "Paste or upload the assessment you already use. Nothing leaves your device at this point.",
  },
  {
    verb: "Clear",
    formal: "Cyber & Data Protection Act gate",
    what: "We check the text for student personal information — names, registration numbers, phone numbers, national ID and email patterns. Generation stays locked until it is clean.",
  },
  {
    verb: "Assay",
    formal: "Redesign",
    what: "Three versions come back: AI-Assisted, AI-Limited and AI-Resistant, each with a marking rubric and Zimbabwean context anchors.",
  },
  {
    verb: "Judge",
    formal: "Alignment score · [VERIFY] register",
    what: "Compare the three, read the per-criterion justifications, and check anything tagged [VERIFY] before you use it.",
  },
  {
    verb: "File",
    formal: "ZNQF · ZIMCHE mapping",
    what: "The Faculty AI Governance Log — nine sections, hash-stamped — ready to file with your department.",
  },
  {
    verb: "Share",
    formal: "WhatsApp · formal bundle",
    what: "Send the chosen version to students in numbered WhatsApp messages, or download the pack for formal filing.",
  },
];

const GLOSSARY = [
  ["CAT", "Continuous assessment test. In most Zimbabwean module regulations continuous assessment carries about 30% of the marks and the final examination about 70%; institutions vary."],
  ["Continuous assessment", "The coursework half of a module's marks — essays, reports, tests, practicals — the part generative AI has disrupted most."],
  ["ZNQF level", "The Zimbabwe National Qualifications Framework level of the qualification, used here to describe the demand of the task. Mappings are shown as verified or pending, never asserted."],
  ["ZIMCHE", "The Zimbabwe Council for Higher Education — the quality-assurance and accreditation body whose reviewers are an audience for the governance log."],
  ["Education 5.0", "Zimbabwe's heritage-based higher-education model: teaching, research, community service, innovation and industrialisation."],
  ["Supplementary examination", "A repeat examination sitting offered after a failed attempt, under the institution's regulations."],
  ["Industrial attachment", "Supervised work placement forming part of a programme; also called work-related learning."],
  ["Judgement Trail Pack", "The four items a student submits to evidence their own judgement: draft history, AI prompts and outputs log, decision memo, feedback-response note."],
  ["[VERIFY]", "A tag the tool places on any figure, rate or policy title it cannot vouch for. Check it against the source before using it with students."],
  ["Marks", "Used throughout in preference to 'grades'."],
];

function Help() {
  return (
    <div className="min-h-screen bg-background text-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link to="/" className="text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-primary">
          ← KudzidzisAI
        </Link>
        <h1
          className="mt-4 text-3xl text-primary"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
        >
          Help &amp; glossary
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          What this means: six steps take one assessment you already own and return three AI-era versions plus
          the paperwork to file them.
        </p>

        <h2 className="mt-10 text-lg text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
          The two-minute walkthrough
        </h2>
        <ol className="mt-4 space-y-3">
          {RAIL.map((s, i) => (
            <li key={s.verb}>
              <Card className="p-4">
                <div className="flex items-baseline gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-sm font-semibold text-primary">{s.verb}</span>
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                    {s.formal}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{s.what}</p>
              </Card>
            </li>
          ))}
        </ol>

        <h2 className="mt-10 text-lg text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
          Glossary
        </h2>
        <dl className="mt-4 divide-y divide-border border-y border-border">
          {GLOSSARY.map(([term, def]) => (
            <div key={term} className="py-3">
              <dt className="text-sm font-semibold text-foreground">{term}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{def}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 text-xs text-muted-foreground">
          Mappings to ZIMCHE and the ZNQF are described as <em>mapped to</em>, never as certified by. Anything the
          tool cannot vouch for is tagged [VERIFY].
        </p>
      </div>
    </div>
  );
}
