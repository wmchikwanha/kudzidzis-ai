export function LegacyNote({ status }: { status?: string | null }) {
  if (status === "invalid") {
    return (
      <div className="mt-2 rounded border border-destructive/40 bg-destructive/5 px-2 py-1 text-[11px] text-destructive">
        Failed strict validation after a retry. Regenerate before export.
      </div>
    );
  }
  if (status !== "legacy") return null;
  return (
    <div className="mt-2 rounded border border-accent/30 bg-accent/5 px-2 py-1 text-[11px] text-muted-foreground">
      Generated before validation, regenerate to verify.
    </div>
  );
}
