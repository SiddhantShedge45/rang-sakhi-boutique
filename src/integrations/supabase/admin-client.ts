import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

function createAdminSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    if (
      (supabaseKey.startsWith("sb_publishable_") || supabaseKey.startsWith("sb_secret_")) &&
      headers.get("Authorization") === `Bearer ${supabaseKey}`
    ) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

function createAdminSupabaseClient() {
  const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
  const supabaseKey =
    import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] || process.env["SUPABASE_PUBLISHABLE_KEY"];

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing Supabase environment variables");
  }

  return createClient<Database>(supabaseUrl, supabaseKey, {
    global: { fetch: createAdminSupabaseFetch(supabaseKey) },
    auth: {
      storage: typeof window !== "undefined" ? sessionStorage : undefined,
      storageKey: "rangsakhi-admin-auth",
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

let adminSupabaseClient: ReturnType<typeof createAdminSupabaseClient> | undefined;

export const adminSupabase = new Proxy(
  {} as ReturnType<typeof createAdminSupabaseClient>,
  {
    get(_, prop, receiver) {
      if (!adminSupabaseClient) adminSupabaseClient = createAdminSupabaseClient();
      return Reflect.get(adminSupabaseClient, prop, receiver);
    },
  },
);
