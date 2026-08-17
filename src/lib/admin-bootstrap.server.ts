import { supabaseAdmin } from "@/integrations/supabase/client.server";

/** Deterministic internal email for username-based admin login. */
function adminEmail(username: string): string {
  return `${username.trim().toLowerCase()}@rangsakhi.admin`;
}

/**
 * One-time bootstrap: creates the very first admin account.
 * Refuses to run once any admin exists, so it cannot be abused later.
 */
export async function createFirstAdmin(username: string, password: string) {
  const { data: existing, error: roleError } = await supabaseAdmin
    .from("user_roles")
    .select("id")
    .eq("role", "admin")
    .limit(1)
    .maybeSingle();
  if (roleError) throw new Error(roleError.message);
  if (existing) throw new Error("An admin account already exists. Please sign in.");

  const email = adminEmail(username);
  const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: username, is_admin: true },
  });
  if (error || !created.user)
    throw new Error(error?.message ?? "Could not create the admin account.");

  const { error: grantError } = await supabaseAdmin
    .from("user_roles")
    .insert({ user_id: created.user.id, role: "admin" });
  if (grantError) throw new Error(grantError.message);

  return { ok: true, email };
}
