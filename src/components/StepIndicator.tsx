// The workflow rail (v2): the six verbs a lecturer actually performs.
// Plain-word label first, the formal/regulatory term beside it as a chip so
// lecturers recognise their own regulations.

const STEPS = [
  { key: "set", label: "Set", chip: "Capture" },
  { key: "clear", label: "Clear", chip: "Cyber & Data Protection Act gate" },
  { key: "assay", label: "Assay", chip: "Redesign" },
  { key: "judge", label: "Judge", chip: "Alignment score · [VERIFY]" },
  { key: "file", label: "File", chip: "ZNQF · ZIMCHE mapping" },
  { key: "share", label: "Share", chip: "WhatsApp · formal bundle" },
] as const;

type RailKey = (typeof STEPS)[number]["key"];

// Backwards-compatible aliases for the keys the existing pages already pass.
const ALIAS: Record<string, RailKey> = {
  paste: "set",
  anonymise: "clear",
  variants: "assay",
  results: "judge",
  log: "file",
  export: "share",
};

export type StepKey = RailKey | keyof typeof ALIAS;

export function StepIndicator({ current }: { current: StepKey }) {
  const key = (ALIAS[current] ?? current) as RailKey;
  const idx = STEPS.findIndex((s) => s.key === key);

  return (
    <nav aria-label="Workflow" className="mb-8">
      <ol className="flex flex-wrap items-stretch gap-x-2 gap-y-3">
        {STEPS.map((s, i) => {
          const done = i < idx;
          const active = i === idx;
          return (
            <li key={s.key} className="flex items-center gap-2">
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
              {i < STEPS.length - 1 && <span className="ml-1 text-muted-foreground/40">›</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
