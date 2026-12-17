import fs from "node:fs/promises";
import { resolveUploadPath } from "@/lib/storage";

const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg" };

export async function GET(_req: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path } = await ctx.params;
  const rel = path.join("/");
  const ext = rel.split(".").pop() ?? "";
  if (!TYPES[ext] || !/^[\w\-/]+\.(webp|jpg)$/.test(rel)) return new Response("Not found", { status: 404 });
  const full = resolveUploadPath(rel);
  if (!full) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(full);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
