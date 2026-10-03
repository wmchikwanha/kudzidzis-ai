// The workflow rail (v3): Set, Clear, Assay, Judge, Review, Export.
// Plain-word label first, the formal/regulatory term beside it as a chip.
// Each step links to its page when an assessment is in context.
import { Link, useParams } from "@tanstack/react-router";

const STEPS = [
  { key: "set", label: "Set", chip: "Capture", to: "/assessments/new" },
  { key: "clear", label: "Clear", chip: "Cyber & Data Protection Act gate", to: "/assessments/$id/anonymise" },
  { key: "assay", label: "Assay", chip: "Redesign", to: "/assessments/$id/processing" },
  { key: "judge", label: "Judge", chip: "Alignment score · [VERIFY]", to: "/assessments/$id/results" },
  { key: "review", label: "Review", chip: "QA · ZIMCHE mapping · Governance Log", to: "/assessments/$id/review" },
  { key: "export", label: "Export", chip: "WhatsApp · formal bundle", to: "/assessments/$id/export" },
] as const;

type RailKey = (typeof STEPS)[number]["key"];

const ALIAS: Record<string, RailKey> = {
  paste: "set",
  anonymise: "clear",
  variants: "assay",
  results: "judge",
  log: "review",
  file: "review",
  share: "export",
};

export type StepKey = RailKey | keyof typeof ALIAS;

export function StepIndicator({
  current,
  assessmentId,
}: {
  current?: StepKey;
  assessmentId?: string;
}) {
  const params = useParams({ strict: false }) as { id?: string };
  const id = assessmentId ?? params.id;
  const key = current ? ((ALIAS[current] ?? current) as RailKey) : null;
  const idx = key ? STEPS.findIndex((s) => s.key === key) : -1;

  return (
    <nav aria-label="Workflow" className="mb-8">
      <ol className="flex flex-wrap items-stretch gap-x-2 gap-y-3">
        {STEPS.map((s, i) => {
          const done = i < idx;
          const active = i === idx;
          const inner = (
            <div className="flex items-center gap-2">
              <span
                className={
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold " +
                  (active
                    ? "border-primary bg-primary text-primary-foreground"
                    : done
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground")
                }
                aria-current={active ? "step" : undefined}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className="flex flex-col leading-tight">
                <span
                  className={
                    "text-[11px] uppercase tracking-[0.16em] " +
                    (active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground")
                  }
                >
                  {s.label}
                </span>
                <span className="hidden text-[10px] text-muted-foreground/80 sm:inline">{s.chip}</span>
              </span>
            </div>
          );
          const linkable = s.key === "set" || !!id;
          return (
            <li key={s.key} className="flex items-center gap-2">
              {linkable ? (
                <Link
                  to={s.to}
                  params={s.key === "set" ? undefined : ({ id: id! } as never)}
                  className="rounded-md px-1 py-0.5 transition hover:bg-secondary"
                >
                  {inner}
                </Link>
              ) : (
                <div className="opacity-70" title="Start or open an assessment to unlock this step">
                  {inner}
                </div>
              )}
              {i < STEPS.length - 1 && <span className="ml-1 text-muted-foreground/40">›</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
