import { createFileRoute } from "@tanstack/react-router";

const ALLOWED_BUCKETS = new Set(["product-images", "upi-qr"]);

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const splat = String(params._splat ?? "");
        const [bucket, ...rest] = splat.split("/");
        const path = rest.join("/");
        if (!bucket || !ALLOWED_BUCKETS.has(bucket) || !path || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }
        const { fetchMedia } = await import("@/lib/admin.server");
        const { data, error } = await fetchMedia(bucket, path);
        if (error || !data) return new Response("Not found", { status: 404 });
        return new Response(await data.arrayBuffer(), {
          headers: {
            "content-type": data.type || "image/jpeg",
            "cache-control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
