import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { adminSupabase } from "@/integrations/supabase/admin-client";
import { AdminSidebar } from "@/components/AdminSidebar";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await adminSupabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth", search: { mode: "admin" } });
    const { data: isAdmin } = await adminSupabase.rpc("has_role", {
      _user_id: data.user.id,
      _role: "admin",
    });
    if (!isAdmin) throw redirect({ to: "/auth", search: { mode: "admin" } });
    return { adminId: data.user.id };
  },
  head: () => ({ meta: [{ title: "Admin — Rang Sakhi" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <AdminSidebar />
      <main className="w-full min-w-0 flex-1 overflow-auto">
        <div className="mx-auto w-full min-w-0 max-w-6xl px-3 py-5 sm:px-6 sm:py-6 md:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
