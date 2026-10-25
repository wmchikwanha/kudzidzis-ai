// Raw (un-redacted) assessment text lives only in browser memory until the
// lecturer passes the privacy gate. It is never written to the database.
const pending = new Map<string, string>();

export function setPendingText(assessmentId: string, text: string) {
  pending.set(assessmentId, text);
}
export function takePendingText(assessmentId: string): string | undefined {
  return pending.get(assessmentId);
}
export function clearPendingText(assessmentId: string) {
  pending.delete(assessmentId);
}

/** The only assessment text the app should read: the redacted copy. */
export function assessmentText(a: { redacted_text?: string | null; original_text?: string | null }): string {
  return a.redacted_text ?? "";
}
