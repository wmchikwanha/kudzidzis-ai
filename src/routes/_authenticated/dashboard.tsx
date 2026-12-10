import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { subjectLabel } from "@/lib/subjectAreas";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { DEMO_ROLES, clearDemoRole, getDemoRole, roleLabel, setDemoRole, type DemoRoleId } from "@/lib/demoRole";
import { AboutModal } from "@/components/AboutModal";
import { SampleQuestions } from "@/components/SampleQuestions";
import { StepIndicator } from "@/components/StepIndicator";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — KudzidzisAI" },
      { name: "description", content: "Your assessments and their AI-era redesign status." },
      { property: "og:title", content: "Dashboard — KudzidzisAI" },
      { property: "og:description", content: "Role-specific assessment redesign and quality assurance workbench." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  variants_generated: "Variants generated",
  log_generated: "Log generated",
};

type RoleHome = {
  heading: string;
  intro: string;
  primary: { label: string; to: string };
  focus: { title: string; body: string }[];
  showSamples: boolean;
  listHeading: string;
  listIntro: string;
};

const ROLE_HOME: Record<DemoRoleId, RoleHome> = {
  lecturer: {
    heading: "Redesign an assessment",
    intro:
      "Bring in a question, clear it through the privacy check, and get three defensible AI-era variants plus a governance log you can hand to your Dean.",
    primary: { label: "+ New assessment", to: "/assessments/new" },
    focus: [
      {
        title: "1. Bring in the question",
        body: "Paste it, upload a PDF or DOCX, or take one of the sample questions below.",
      },
      {
        title: "2. Clear the privacy gate",
        body: "Student names, IDs, phone numbers and emails are flagged before anything leaves the browser.",
      },
      {
        title: "3. Export to students",
        body: "Variants come out as WhatsApp-ready chunks you can send straight to a class group.",
      },
    ],
    showSamples: true,
    listHeading: "Your assessments",
    listIntro: "Everything you have redesigned in this demo session.",
  },
  dean: {
    heading: "Review redesigns across your faculty",
    intro:
      "Read the rationale behind each redesign, check the workforce alignment score, and confirm every changed assessment carries a signed governance log.",
    primary: { label: "Review an assessment", to: "/dashboard" },
    focus: [
      {
        title: "Redesign rationale",
        body: "Each assessment records why it changed and which AI-use condition was chosen.",
      },
      {
        title: "Workforce alignment score",
        body: "Five criteria scored out of 20 each, with a written justification per criterion.",
      },
      {
        title: "Governance log",
        body: "Nine numbered sections ending in a declaration — the document you sign off on.",
      },
    ],
    showSamples: false,
    listHeading: "Assessments awaiting your review",
    listIntro: "Open one to read its rationale, scoring and governance log.",
  },
  qa: {
    heading: "Audit the paper trail",
    intro:
      "Follow each redesign from original question to signed declaration: hashes, ZIMCHE graduate attribute mapping, and integrity and fairness reasoning.",
    primary: { label: "Open an audit trail", to: "/dashboard" },
    focus: [
      {
        title: "Document integrity",
        body: "Every log is hashed with SHA-256 over a canonical form, so the filed PDF can be verified.",
      },
      {
        title: "ZIMCHE mapping",
        body: "Graduate attributes are mapped explicitly in the log and in the PDF export.",
      },
      {
        title: "Integrity & fairness",
        body: "Access, equity and academic integrity considerations are recorded, not assumed.",
      },
    ],
    showSamples: false,
    listHeading: "Records in this session",
    listIntro: "Open a record to inspect its log, hash and declaration.",
  },
};

function Dashboard() {
  const [role, setRole] = useState<DemoRoleId | null>(null);
  const [roleReady, setRoleReady] = useState(false);

  useEffect(() => {
    setRole(getDemoRole());
    setRoleReady(true);
  }, []);

  function chooseRole(id: DemoRoleId) {
    setDemoRole(id);
    setRole(id);
  }

  const { data: assessments, isLoading } = useQuery({
    queryKey: ["assessments"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assessments")
        .select("id, title, course_code, subject_area, status, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  return (
    <AppShell>
      {roleReady && !role && (
        <Card className="mb-8 p-6">
          <h2
            className="text-xl text-primary"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
          >
            Choose your role to start testing
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            No account required — this is the cloud demo twin. Pick the lens you want to explore
            the workbench through. You can change it later by resetting the demo.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {DEMO_ROLES.map((r) => (
              <button
                key={r.id}
                onClick={() => chooseRole(r.id)}
                className="rounded-md border border-border p-4 text-left transition hover:border-primary/50 hover:bg-secondary"
              >
                <div className="text-sm font-semibold text-foreground">{r.label}</div>
                <div className="mt-1 text-xs text-muted-foreground">{r.blurb}</div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {role && (
        <>
          <StepIndicator assessmentId={assessments?.[0]?.id} />
          <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {roleLabel(role)} view
              </div>
              <h1
                className="mt-1 text-3xl text-primary"
                style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
              >
                {ROLE_HOME[role].heading}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                {ROLE_HOME[role].intro}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <AboutModal />
              <Button variant="ghost" size="sm" onClick={() => {
                  clearDemoRole();
                  setRole(null);
                }}>
                Switch role
              </Button>
              {role === "lecturer" && (
                <Link to="/assessments/new">
                  <Button>+ New assessment</Button>
                </Link>
              )}
            </div>
          </div>

          <div className="mb-10 grid grid-cols-1 gap-3 md:grid-cols-3">
            {ROLE_HOME[role].focus.map((f) => (
              <Card key={f.title} className="p-5">
                <div className="text-sm font-semibold text-foreground">{f.title}</div>
                <p className="mt-1.5 text-xs text-muted-foreground">{f.body}</p>
              </Card>
            ))}
          </div>

          {ROLE_HOME[role].showSamples && <SampleQuestions />}

          <div className="mb-4">
            <h2
              className="text-xl text-primary"
              style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
            >
              {ROLE_HOME[role].listHeading}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{ROLE_HOME[role].listIntro}</p>
          </div>
        </>
      )}

      {role &&
        (isLoading ? (
          <div className="text-sm text-muted-foreground">Loading…</div>
        ) : !assessments || assessments.length === 0 ? (
          <Card className="p-10 text-center">
            <p className="text-sm font-medium text-foreground">
              No assessments yet.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {role === "lecturer"
              ? "Paste an exam question, redact any student identifiers, and we'll produce three defensible AI-era variants plus a formal governance log you can put in front of your Dean."
              : "Nothing has been redesigned in this demo session yet. Switch to the Lecturer view to create one from a sample question, then come back here to review it."}
            </p>
            {role === "lecturer" && (
              <div className="mt-4">
                <Link to="/assessments/new">
                  <Button>+ New assessment</Button>
                </Link>
              </div>
            )}
          </Card>
        ) : (
          <div className="space-y-3">
            {assessments.map((a) => (
              <Link
                key={a.id}
                to={role === "lecturer" ? "/assessments/$id/anonymise" : "/assessments/$id/review"}
                params={{ id: a.id }}
              >
                <Card className="flex items-center justify-between p-5 transition hover:border-primary/40">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{a.title}</span>
                      {a.course_code && (
                        <span className="text-xs text-muted-foreground">· {a.course_code}</span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {subjectLabel(a.subject_area)} · {format(new Date(a.created_at), "d MMM yyyy")}
                    </div>
                  </div>
                  <Badge variant={a.status === "log_generated" ? "default" : "secondary"}>
                    {STATUS_LABEL[a.status] ?? a.status}
                  </Badge>
                </Card>
              </Link>
            ))}
          </div>
        ))}

    </AppShell>
  );
}