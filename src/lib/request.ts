import "server-only";
import { headers } from "next/headers";
import { createHash } from "node:crypto";

/** IP do visitante transformado em hash (não guardamos o IP em texto puro). */
export async function clientKey() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}
