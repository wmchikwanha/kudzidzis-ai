import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "KudzidzisAI — Faculty AI Governance Workbench" }, { name: "description", content: "Redesign Zimbabwean tertiary assessments for the AI era and document lecturer judgement." }, { property: "og:title", content: "KudzidzisAI — Faculty AI Governance Workbench" }, { property: "og:description", content: "Redesign Zimbabwean tertiary assessments for the AI era and document lecturer judgement." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Landing,
});

const emailSchema = z.string().trim().email().max(255);

function Wordmark({ size = "text-3xl" }: { size?: string }) {
  return (
    <div>
      <div
        className={`${size} tracking-tight text-primary`}
        style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, letterSpacing: "-0.02em" }}
      >
        KudzidzisAI
      </div>
      <div className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
        The Faculty AI Governance Workbench
      </div>
    </div>
  );
}

function Landing() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [institution, setInstitution] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [joined, setJoined] = useState(false);

  async function submitWaitlist(e: React.FormEvent) {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error("Please enter a valid email.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.from("waitlist").insert({
      email: parsed.data,
      role: role || null,
      institution: institution || null,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Could not join the waitlist. Please try again.");
      return;
    }
    setJoined(true);
    setEmail("");
    setRole("");
    setInstitution("");
  }

  return (
    <div className="min-h-screen bg-background text-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
      <header className="border-b border-border/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Wordmark />
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm"><Link to="/verify">Verify log</Link></Button>
            <span className="hidden text-xs uppercase tracking-[0.18em] text-muted-foreground md:inline">
              No sign-up needed
            </span>
            <Link to="/dashboard">
              <Button size="sm">Open the demo</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-16 pb-14">
        <div className="max-w-3xl">
          <p className="mb-4 inline-block border-l-2 border-accent pl-3 text-xs uppercase tracking-[0.22em] text-accent">
            For Zimbabwean higher education
          </p>
          <h1
            className="text-5xl leading-[1.05] tracking-tight text-primary md:text-6xl"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, letterSpacing: "-0.025em" }}
          >
            Redesign your assessments for the AI era — and document it, formally.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            KudzidzisAI turns an ordinary exam question into three defensible variants — AI-Assisted,
            AI-Limited, AI-Resistant — and produces a timestamped Faculty AI Governance Log you can
            put in front of your Dean.
          </p>
          <div className="mt-8 flex gap-3">
            <Link to="/dashboard">
              <Button size="lg">Start a redesign</Button>
            </Link>
            <a href="#how" className="inline-flex items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-secondary">
              How it works
            </a>
          </div>
          <div className="mt-8 border-l-2 border-accent/70 bg-accent/5 px-4 py-3 text-sm text-foreground">
            <span className="font-semibold text-accent">Honesty label.</span>{" "}
            This is the cloud demo twin. The full product runs entirely on your own machine with no
            internet connection.
          </div>
        </div>
      </section>

      <section id="how" className="border-y border-border/70 bg-card">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-16 md:grid-cols-3">
          {[
            { n: "01", h: "Paste an assessment", p: "Drop in an existing exam question. The privacy gate blocks anything with student names, IDs, or numbers before any AI call." },
            { n: "02", h: "Get three variants", p: "AI-Assisted, AI-Limited, AI-Resistant. Each carries a Workforce Alignment Score so you can defend the choice." },
            { n: "03", h: "Download the Log", p: "A formal, hashed Faculty AI Governance Log PDF — your paper trail for auditors, boards, and heads of department." },
          ].map((s) => (
            <div key={s.n}>
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Step {s.n}</div>
              <h3
                className="mt-2 text-xl text-primary"
                style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
              >
                {s.h}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.p}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <h2
          className="text-3xl text-primary"
          style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
        >
          Join the waitlist
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Lecturers, deans, and quality-assurance officers in Zimbabwean tertiary institutions.
        </p>
        {joined ? (
          <div className="mt-6 rounded-md border border-accent/40 bg-accent/5 p-6">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Mazviita</div>
            <p className="mt-2 text-lg text-foreground" style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}>
              You're on the waitlist.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              We'll be in touch when the on-premises build is ready for your institution. In the meantime you
              can try the cloud demo twin.
            </p>
            <div className="mt-4 flex gap-2">
              <Link to="/dashboard"><Button size="sm">Try the demo</Button></Link>
              <button
                onClick={() => setJoined(false)}
                className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-primary"
              >
                Add another person
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submitWaitlist} className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <Input placeholder="you@university.ac.zw" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input placeholder="Role (e.g. Senior Lecturer)" value={role} onChange={(e) => setRole(e.target.value)} maxLength={100} />
            <Input placeholder="Institution" value={institution} onChange={(e) => setInstitution(e.target.value)} maxLength={200} />
            <div className="md:col-span-3">
              <Button type="submit" disabled={submitting}>{submitting ? "Adding…" : "Join waitlist"}</Button>
            </div>
            <p className="md:col-span-3 text-xs text-muted-foreground">
              Privacy note: never enter student data into the cloud demo. Use anonymised text only.
            </p>
          </form>
        )}
      </section>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-6 py-8 text-xs text-muted-foreground md:flex-row">
          <div>© {new Date().getFullYear()} KudzidzisAI. Built for Zimbabwean tertiary education. Developed by Walter C.</div>
          <div>Kudzidzisa · to teach.</div>
        </div>
      </footer>
    </div>
  );
}
