import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Verifies the caller holds the admin role using their own (RLS-scoped) client. */
export async function assertAdmin(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error("Could not verify permissions.");
  if (!data) throw new Error("Forbidden");
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base) || "product";
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const candidate = attempt === 0 ? root : `${root}-${attempt + 1}`;
    const { data } = await supabaseAdmin
      .from("products")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (!data || data.id === ignoreId) return candidate;
  }
  return `${root}-${Date.now()}`;
}

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** Stores a base64 image in Storage and returns a stable app-served URL. */
export async function storeImage(
  bucket: string,
  base64: string,
  contentType: string,
  prefix: string,
) {
  const ext = MIME_EXT[contentType];
  if (!ext) throw new Error("Unsupported image type. Please use JPG, PNG or WebP.");
  const bytes = Buffer.from(base64, "base64");
  if (bytes.byteLength > 6 * 1024 * 1024)
    throw new Error("Image is too large. Please choose a smaller photo.");
  const path = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabaseAdmin.storage.from(bucket).upload(path, bytes, {
    contentType,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return `/api/public/media/${bucket}/${path}`;
}

export async function fetchMedia(bucket: string, path: string) {
  return supabaseAdmin.storage.from(bucket).download(path);
}
