import { useEffect, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, usernameToEmail } from "@/lib/auth";
import { bootstrapAdmin } from "@/lib/admin.functions";

const searchSchema = z.object({
  mode: z.enum(["customer", "admin"]).optional(),
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  ssr: false,
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in — Rang Sakhi" },
      {
        name: "description",
        content: "Sign in or create your Rang Sakhi account to track orders and check out faster.",
      },
      { property: "og:title", content: "Sign in — Rang Sakhi" },
      {
        property: "og:description",
        content: "Sign in or create your Rang Sakhi account to track orders and check out faster.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { session, isAdmin, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const isAdminMode = search.mode === "admin";

  useEffect(() => {
    if (loading || !session) return;
    if (isAdmin) void navigate({ to: "/admin", replace: true });
    else
      void navigate({
        to: search.redirect === "checkout" ? "/checkout" : "/account",
        replace: true,
      });
  }, [loading, session, isAdmin, navigate, search.redirect]);

  async function customerSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    });
    setBusy(false);
    if (error) toast.error(error.message);
  }

  async function customerSignUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    const email = String(form.get("email") ?? "").trim();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: String(form.get("password") ?? ""),
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: String(form.get("fullName") ?? "").trim(),
          phone: String(form.get("phone") ?? "").trim(),
        },
      },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    if (!data.session)
      toast.success("Account created. Please check your email to confirm, then sign in.");
  }

  async function adminSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    const email = usernameToEmail(username);
    let { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      // First-time setup: creates the owner account only if no admin exists yet.
      try {
        await bootstrapAdmin({ data: { username, password } });
        ({ error } = await supabase.auth.signInWithPassword({ email, password }));
      } catch {
        /* an admin already exists — fall through to the sign-in error */
      }
    }
    setBusy(false);
    if (error) toast.error("Incorrect username or password.");
  }

  return (
    <Layout>
      <div className="container-page max-w-md py-8">
        <h1 className="font-display text-2xl text-primary">
          {isAdminMode ? "Admin Login" : "My Account"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isAdminMode
            ? "Owner access to products, orders and settings."
            : "Sign in to save your details and track orders."}
        </p>

        {isAdminMode ? (
          <form
            onSubmit={adminSignIn}
            className="mt-6 space-y-4 rounded-xl border border-border bg-card p-4"
          >
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                name="username"
                required
                autoComplete="username"
                className="mt-1.5 h-12"
              />
            </div>
            <div>
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="mt-1.5 h-12"
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? "Signing in..." : "Sign in"}
            </Button>
            <Link
              to="/auth"
              search={{ mode: "customer" }}
              className="block text-center text-sm text-muted-foreground underline"
            >
              Customer login
            </Link>
          </form>
        ) : (
          <Tabs defaultValue="signin" className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form
                onSubmit={customerSignIn}
                className="space-y-4 rounded-xl border border-border bg-card p-4"
              >
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="mt-1.5 h-12"
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    className="mt-1.5 h-12"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={busy}>
                  {busy ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form
                onSubmit={customerSignUp}
                className="space-y-4 rounded-xl border border-border bg-card p-4"
              >
                <div>
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    required
                    maxLength={80}
                    className="mt-1.5 h-12"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Mobile number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    inputMode="tel"
                    className="mt-1.5 h-12"
                  />
                </div>
                <div>
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    required
                    className="mt-1.5 h-12"
                  />
                </div>
                <div>
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="mt-1.5 h-12"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={busy}>
                  {busy ? "Creating account..." : "Create account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </Layout>
  );
}
