import { createFileRoute, Outlet } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Showcase mode: no sign-in wall. Every visitor gets a disposable demo
    // session automatically so they can test the workbench immediately.
    const { data } = await supabase.auth.getUser();
    if (data.user) return { user: data.user };
    const { data: anon, error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
    return { user: anon.user };
  },
  component: () => <Outlet />,
});