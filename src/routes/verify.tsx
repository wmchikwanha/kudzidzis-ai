import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { z } from "zod";
import { FileCheck2, ShieldCheck, Search, Upload, Download, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { inspectAuditRecord, MAX_AUDIT_BYTES, normaliseHash, type AuditLookupResult } from "@/lib/audit";
import { lookupAuditHash } from "@/lib/audit.functions";

const description = "Independently check a filed KudzidzisAI Governance Log fingerprint and verify downloaded audit-record content.";
export const Route = createFileRoute("/verify")({
  validateSearch: z.object({ hash: z.string().optional().catch(undefined) }),
  head: () => ({ meta: [
    { title: "Audit & Hash Verification — KudzidzisAI" },
    { name: "description", content: description },
    { property: "og:title", content: "Audit & Hash Verification — KudzidzisAI" },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "referrer", content: "no-referrer" },
  ] }),
  component: VerifyPage,
});

type Report = { hash: string; checkedAt: string; contentChecked: boolean; result: AuditLookupResult };

function VerifyPage() {
  const search = Route.useSearch();
  const lookup = useServerFn(lookupAuditHash);
  const [hash, setHash] = useState(search.hash ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [fileName, setFileName] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  async function check(value: string, contentChecked: boolean) {
    const valid = normaliseHash(value);
    if (!valid) { setError("Enter the complete 64-character SHA-256 fingerprint, not the shortened reference."); return; }
    setBusy(true); setError(""); setReport(null);
    try {
      const result = await lookup({ data: { hash: valid } });
      setReport({ hash: valid, checkedAt: new Date().toISOString(), contentChecked, result });
    } catch { setError("Verification is temporarily unavailable. Please try again."); }
    finally { setBusy(false); }
  }

  async function checkFile(file: File) {
    setReport(null); setError(""); setFileName(file.name); setBusy(true);
    try {
      if (file.size > MAX_AUDIT_BYTES) throw new Error("Choose an audit record no larger than 2 MB.");
      const inspected = await inspectAuditRecord(await file.text());
      setHash(inspected.expected);
      if (!inspected.matches) {
        setError("Content mismatch: this audit record has changed, or its fingerprint was replaced. It does not match the enclosed fingerprint.");
        return;
      }
      await check(inspected.computed, true);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not read this audit record."); }
    finally { setBusy(false); if (fileInput.current) fileInput.current.value = ""; }
  }

  function downloadReport() {
    if (!report) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ ...report, scope: "Canonical governance log JSON only; not PDF bytes, signatures, factual correctness, or accreditation." }, null, 2)], { type: "application/json" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `verification-${report.hash.slice(0, 12)}.json`; anchor.click(); URL.revokeObjectURL(url);
  }

  const matched = report?.result.status === "matched";
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Link to="/" className="font-serif text-xl font-semibold text-primary">KudzidzisAI</Link>
          <span className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Public audit desk</span>
          <Button asChild variant="outline" size="sm"><Link to="/dashboard">Open workbench</Link></Button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <div className="mb-8 border-b border-border pb-6">
          <FileCheck2 className="mb-4 h-9 w-9 text-primary" aria-hidden="true" />
          <h1 className="font-serif text-3xl font-semibold text-primary sm:text-4xl">Audit & Hash Verification</h1>
          <p className="mt-3 text-muted-foreground">Faculty AI Governance Log · SHA-256 integrity check</p>
          <p className="mt-2 text-sm text-muted-foreground">No account required. Assessment content and lecturer details are not publicly disclosed.</p>
        </div>
        <Tabs defaultValue="hash" onValueChange={() => { setError(""); setReport(null); }}>
          <TabsList className="mb-6 grid w-full grid-cols-2">
            <TabsTrigger value="hash" disabled={busy}>Check fingerprint</TabsTrigger>
            <TabsTrigger value="record" disabled={busy}>Check audit record</TabsTrigger>
          </TabsList>
          <TabsContent value="hash">
            <form onSubmit={(event) => { event.preventDefault(); void check(hash, false); }} className="space-y-4">
              <Label htmlFor="audit-hash">Full document fingerprint</Label>
              <Input id="audit-hash" className="font-mono text-xs sm:text-sm" placeholder="64-character SHA-256 fingerprint" value={hash} maxLength={128} disabled={busy} onChange={(event) => { setHash(event.target.value); setReport(null); setError(""); }} autoComplete="off" spellCheck={false} />
              <p className="text-xs leading-5 text-muted-foreground">Use the full fingerprint in the Governance Log PDF footer. A matching fingerprint confirms a filed record exists, not that the PDF itself is unchanged.</p>
              <Button type="submit" disabled={busy || !hash.trim()}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}{busy ? "Checking…" : "Verify fingerprint"}</Button>
            </form>
          </TabsContent>
          <TabsContent value="record" className="space-y-4">
            <Label htmlFor="audit-file">Governance Log audit record (.json)</Label>
            <input ref={fileInput} id="audit-file" type="file" accept=".json,application/json" className="sr-only" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void checkFile(file); }} />
            <div className="flex flex-wrap items-center gap-3 border border-dashed border-border p-5">
              <Button variant="outline" onClick={() => fileInput.current?.click()} disabled={busy}><Upload className="mr-2 h-4 w-4" />{busy ? "Checking…" : "Choose audit record"}</Button>
              <span className="min-w-0 break-all text-xs text-muted-foreground">{fileName || "JSON · maximum 2 MB"}</span>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">The file stays in your browser. Only its computed fingerprint is sent for lookup. Download this record alongside the PDF from the Governance Log page.</p>
          </TabsContent>
        </Tabs>
        {error && <div role="alert" className="mt-6 flex gap-3 border-l-4 border-destructive bg-destructive/5 p-4 text-sm text-destructive"><AlertTriangle className="h-5 w-5 shrink-0" />{error}</div>}
        {report && <section aria-live="polite" className={`mt-8 border-l-4 p-5 ${matched ? "border-primary bg-primary/5" : "border-accent bg-accent/5"}`}>
          <h2 className="text-lg font-semibold">{matched ? (report.contentChecked ? "Content matches filed record" : "Fingerprint found in filed records") : report.result.status === "not_found" ? "No matching filed record" : report.result.status === "integrity_mismatch" ? "Filed record integrity mismatch" : "Verification temporarily unavailable"}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{matched ? (report.contentChecked ? "The uploaded log content and the stored log both reproduce the filed SHA-256 fingerprint." : "The stored log reproduces this fingerprint. No uploaded document content was checked.") : report.result.status === "not_found" ? "Check the full fingerprint and confirm the log was filed in this workbench. An absent record does not by itself prove tampering." : report.result.status === "integrity_mismatch" ? "The stored log no longer reproduces its recorded fingerprint. Ask the record owner to investigate before relying on it." : "No integrity conclusion can be made. Try again later."}</p>
          {report.result.status === "matched" && <dl className="mt-4 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-muted-foreground">Record version</dt><dd className="font-medium">{report.result.version === "current" ? "Current" : "Superseded — a newer log exists"}</dd></div><div><dt className="text-muted-foreground">Output validation</dt><dd className="font-medium capitalize">{report.result.validation}</dd></div></dl>}
          <p className="mt-4 break-all font-mono text-xs">{report.hash}</p>
          <p className="mt-2 text-xs text-muted-foreground">Checked {new Date(report.checkedAt).toLocaleString()}</p>
          <Button className="mt-4" variant="outline" size="sm" onClick={downloadReport}><Download className="mr-2 h-4 w-4" />Download verification report</Button>
        </section>}
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="text-sm font-semibold">Verification scope</h2>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">Fingerprints cover the canonical log JSON, not PDF bytes or handwritten signatures. Matching content does not establish factual accuracy, lecturer approval, QA readiness, or ZIMCHE accreditation. Pilot capability mappings remain pilot evidence; formal clearance is unavailable without an approved attribute source.</p>
        </section>
      </main>
    </div>
  );
}
