import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { TourProvider, useTour } from "@/lib/tour";
import { ProductTour } from "@/components/ProductTour";
import { useEffect, useState } from "react";
import { getDemoRole, roleLabel, type DemoRoleId } from "@/lib/demoRole";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <TourProvider>
      <AppShellInner>{children}</AppShellInner>
    </TourProvider>
  );
}

function AppShellInner({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { start } = useTour();
  const [role, setRole] = useState<DemoRoleId | null>(null);

  useEffect(() => {
    setRole(getDemoRole());
  }, []);

  async function resetDemo() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-foreground" style={{ fontFamily: "'Inter', sans-serif" }}>
      <header className="border-b border-border/70 bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex flex-col">
            <span className="text-lg tracking-tight text-primary" style={{ fontFamily: "'Fraunces', serif", fontWeight: 700 }}>
              KudzidzisAI
            </span>
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Faculty AI Governance Workbench
            </span>
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-4">
            {role && (
              <span className="hidden text-xs uppercase tracking-[0.16em] text-muted-foreground md:inline">
                {roleLabel(role)}
              </span>
            )}
            <button onClick={start} className="text-sm text-muted-foreground hover:text-primary">
              Take the tour
            </button>
            <Link to="/zimche" className="text-sm text-muted-foreground hover:text-primary">
              ZIMCHE tracker
            </Link>
            <Link to="/help" className="text-sm text-muted-foreground hover:text-primary">
              Help
            </Link>
            <Link to="/verify" className="text-sm text-muted-foreground hover:text-primary">
              Verify log
            </Link>
            <button onClick={resetDemo} className="text-sm text-muted-foreground hover:text-primary">
              Reset demo
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      <ProductTour />
    </div>
  );
}