export function RadialGauge({ value, label }: { value: number; label?: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const dash = (pct / 100) * c;
  const color = pct >= 75 ? "var(--color-primary)" : pct >= 50 ? "var(--color-accent)" : "var(--color-destructive)";
  return (
    <div className="flex items-center gap-3">
      <svg width="84" height="84" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={r} stroke="var(--color-muted)" strokeWidth="8" fill="none" />
        <circle
          cx="42"
          cy="42"
          r={r}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeDasharray={`${dash} ${c - dash}`}
          strokeDashoffset={c / 4}
          strokeLinecap="round"
          transform="rotate(-90 42 42)"
        />
        <text x="42" y="47" textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--color-foreground)">
          {pct}
        </text>
      </svg>
      <div className="text-xs text-muted-foreground">{label ?? "Workforce Alignment"}</div>
    </div>
  );
}