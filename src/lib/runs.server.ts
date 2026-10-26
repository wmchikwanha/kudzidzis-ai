// Server-only: generation run lifecycle + persistence with the service role.
// Callers MUST verify assessment ownership through the user's RLS client first.
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const STALE_MS = 10 * 60 * 1000;

export class RunInProgress extends Error {
  constructor() {
    super("RUN_IN_PROGRESS: a generation is already running for this assessment. Wait for it to finish.");
  }
}

export async function startRun(assessmentId: string, kind: string, meta: { model: string; promptVersion: string; appCommit: string | null }) {
  // Release runs abandoned by a crashed worker so they cannot block forever.
  await supabaseAdmin
    .from("generation_runs")
    .update({ status: "failed", error: "stale: abandoned", finished_at: new Date().toISOString() })
    .eq("assessment_id", assessmentId)
    .eq("kind", kind)
    .in("status", ["queued", "running"])
    .lt("created_at", new Date(Date.now() - STALE_MS).toISOString());

  const { data, error } = await supabaseAdmin
    .from("generation_runs")
    .insert({
      assessment_id: assessmentId,
      kind,
      status: "running",
      started_at: new Date().toISOString(),
      model: meta.model,
      prompt_version: meta.promptVersion,
      app_commit: meta.appCommit,
    })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") throw new RunInProgress();
    throw new Error(`Could not start generation run: ${error.message}`);
  }
  return data.id as string;
}

export async function finishRun(runId: string, err?: unknown) {
  await supabaseAdmin
    .from("generation_runs")
    .update({
      status: err ? "failed" : "succeeded",
      error: err ? (err instanceof Error ? err.message : String(err)).slice(0, 500) : null,
      finished_at: new Date().toISOString(),
    })
    .eq("id", runId);
}

type RedesignRow = {
  variant: "ai_assisted" | "ai_limited" | "ai_resistant";
  content_markdown: string;
  alignment_score: number;
  alignment_rationale: string;
  model_used: string;
  generation_ms: number;
  prompt_version: string;
  scoring_version: string;
  validation_status: string;
  validation_errors: string[];
};

// Insert new rows, then supersede (never delete) the previous active rows.
export async function saveRedesigns(assessmentId: string, runId: string, appCommit: string | null, rows: RedesignRow[]) {
  const { error } = await supabaseAdmin.from("redesigns").insert(
    rows.map((r) => ({ ...r, assessment_id: assessmentId, run_id: runId, app_commit: appCommit })),
  );
  if (error) throw new Error(`Could not save versions: ${error.message}`);
  await supabaseAdmin
    .from("redesigns")
    .update({ superseded_at: new Date().toISOString() })
    .eq("assessment_id", assessmentId)
    .in("variant", rows.map((r) => r.variant))
    .is("superseded_at", null)
    .neq("run_id", runId);
  // Older rows have run_id NULL, which neq() does not match.
  await supabaseAdmin
    .from("redesigns")
    .update({ superseded_at: new Date().toISOString() })
    .eq("assessment_id", assessmentId)
    .in("variant", rows.map((r) => r.variant))
    .is("superseded_at", null)
    .is("run_id", null);
  await supabaseAdmin.from("assessments").update({ status: "variants_generated" }).eq("id", assessmentId);
}

export async function saveGovernanceLog(args: {
  assessmentId: string;
  userId: string;
  runId: string | null;
  logJson: unknown;
  documentHash: string;
  modelUsed: string | null;
  promptVersion: string | null;
  appCommit: string | null;
  validationStatus: string;
}) {
  const { data, error } = await supabaseAdmin
    .from("governance_logs")
    .insert({
      assessment_id: args.assessmentId,
      user_id: args.userId,
      run_id: args.runId,
      log_json: args.logJson as never,
      document_hash: args.documentHash,
      model_used: args.modelUsed,
      prompt_version: args.promptVersion,
      app_commit: args.appCommit,
      validation_status: args.validationStatus,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Could not file log: ${error.message}`);
  await supabaseAdmin
    .from("governance_logs")
    .update({ superseded_at: new Date().toISOString() })
    .eq("assessment_id", args.assessmentId)
    .is("superseded_at", null)
    .neq("id", data.id);
  await supabaseAdmin.from("assessments").update({ status: "log_generated" }).eq("id", args.assessmentId);
}
