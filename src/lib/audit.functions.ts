import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { normaliseHash, storedLogMatches, type AuditLookupResult } from "@/lib/audit";

export const lookupAuditHash = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ hash: z.string().trim().toLowerCase().regex(/^[a-f0-9]{64}$/) }).strict().parse(input))
  .handler(async ({ data }): Promise<AuditLookupResult> => {
    setResponseHeader("Cache-Control", "no-store");
    // The full unguessable fingerprint is the capability intentionally shared
    // by a record holder. No IDs, content, timestamps or private fields escape.
    const hash = normaliseHash(data.hash);
    if (!hash) return { status: "not_found" };
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: rows, error } = await supabaseAdmin.from("governance_logs")
        .select("log_json,superseded_at,validation_status")
        .eq("document_hash", hash).order("created_at", { ascending: false }).limit(1);
      if (error) return { status: "unavailable" };
      const record = rows?.[0];
      if (!record) return { status: "not_found" };
      if (!(await storedLogMatches(record.log_json, hash))) return { status: "integrity_mismatch" };
      const validation = record.validation_status;
      return {
        status: "matched",
        version: record.superseded_at ? "superseded" : "current",
        validation: validation === "valid" || validation === "invalid" || validation === "legacy" ? validation : "unvalidated",
      };
    } catch { return { status: "unavailable" }; }
  });