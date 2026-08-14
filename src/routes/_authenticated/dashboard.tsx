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
import { DEMO_ROLES, getDemoRole, setDemoRole, type DemoRoleId } from "@/lib/demoRole";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — KudzidzisAI" },
      { name: "description", content: "Your assessments and their AI-era redesign status." },
    ],
  }),
  component: Dashboard,
});

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  variants_generated: "Variants generated",
  log_generated: "Log generated",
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

      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1
            className="text-3xl text-primary"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
          >
            Your assessments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Redesign assessments for the AI era and generate governance logs.
          </p>
        </div>
        <Link to="/assessments/new">
          <Button>+ New assessment</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading…</div>
      ) : !assessments || assessments.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            No assessments yet.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Paste an exam question, redact any student identifiers, and we'll produce three defensible AI-era variants plus a formal governance log you can put in front of your Dean.
          </p>
          <div className="mt-4">
            <Link to="/assessments/new">
              <Button>+ New assessment</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {assessments.map((a) => (
            <Link
              key={a.id}
              to="/assessments/$id/anonymise"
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
      )}
    </AppShell>
  );
}