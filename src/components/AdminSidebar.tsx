import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Package,
  ReceiptText,
  Settings,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { adminSupabase } from "@/integrations/supabase/admin-client";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/products", label: "Products", icon: Package, exact: false },
  { to: "/admin/orders", label: "Orders", icon: ReceiptText, exact: false },
  { to: "/admin/settings", label: "Settings", icon: Settings, exact: false },
];

export function AdminSidebar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await adminSupabase.auth.signOut();
    void navigate({ to: "/auth", search: { mode: "admin" }, replace: true });
  }

  const isActive = (navPath: string, exact: boolean) => {
    if (exact) return location.pathname === navPath;
    return location.pathname.startsWith(navPath);
  };

  return (
    <>
      {/* Mobile header with menu toggle */}
      <div className="sticky top-0 z-40 w-full md:hidden">
        <div className="flex h-14 items-center justify-between border-b border-border bg-primary px-4">
          <Link to="/admin" className="font-display text-lg tracking-wide text-primary-foreground">
            Rang Sakhi
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary-foreground hover:bg-white/10"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile drawer */}
        {open && (
          <>
            <button
              type="button"
              aria-label="Close admin menu"
              className="fixed inset-0 top-14 z-40 bg-foreground/20"
              onClick={() => setOpen(false)}
            />
            <nav className="absolute inset-x-0 top-full z-50 border-b border-border bg-card p-4 shadow-lg">
              <ul className="space-y-2">
              {NAV.map((item) => {
                const active = isActive(item.to, item.exact);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-accent"
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </li>
                );
                })}
              </ul>
              <div className="mt-4 border-t border-border pt-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-sm font-medium text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </nav>
          </>
        )}
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="border-b border-border px-6 py-4">
          <Link to="/admin" className="font-display text-xl tracking-wide text-foreground">
            Rang Sakhi
          </Link>
          <p className="text-xs text-muted-foreground">Admin Panel</p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map((item) => {
            const active = isActive(item.to, item.exact);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-sm font-medium text-destructive hover:bg-destructive/10"
            onClick={signOut}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>
    </>
  );
}
