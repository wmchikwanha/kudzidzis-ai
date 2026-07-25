// Guided demo mode: a subtle step indicator across the top of each assessment
// page so the lecturer always knows where they are in the flow.

const STEPS = [
  { key: "paste", label: "Paste" },
  { key: "anonymise", label: "Anonymise" },
  { key: "variants", label: "Variants" },
  { key: "log", label: "Log" },
  { key: "export", label: "Export" },
] as const;

export type StepKey = (typeof STEPS)[number]["key"];

export function StepIndicator({ current }: { current: StepKey }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
      {STEPS.map((s, i) => {
        const done = i < idx;
        const active = i === idx;
        return (
          <li key={s.key} className="flex items-center gap-2">
            <span
              className={
                "flex h-5 w-5 items-center justify-center rounded-full border text-[10px] " +
                (active
                  ? "border-primary bg-primary text-primary-foreground"
                  : done
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground")
              }
            >
              {i + 1}
            </span>
            <span className={active ? "text-primary" : done ? "text-foreground" : "text-muted-foreground"}>
              {s.label}
            </span>
            {i < STEPS.length - 1 && <span className="mx-1 text-muted-foreground/50">›</span>}
          </li>
        );
      })}
    </ol>
  );
}