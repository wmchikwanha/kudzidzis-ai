import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

export function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const qc = useQueryClient();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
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
          <button onClick={signOut} className="text-sm text-muted-foreground hover:text-primary">
            Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}