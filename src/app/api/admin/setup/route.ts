import { randomBytes, scrypt } from "crypto";
import { promisify } from "util";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const scryptAsync = promisify(scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;
const schema = z.object({ password: z.string().min(10, "Use at least 10 characters.").max(128) });

/**
 * One-time helper: turns a chosen password into ADMIN_PASSWORD_HASH and a fresh AUTH_SECRET
 * for the owner to paste into the hosting settings. Nothing is stored. Disabled for good
 * once ADMIN_PASSWORD_HASH is configured.
 */
export async function POST(req: Request) {
  if (process.env.ADMIN_PASSWORD_HASH) return Response.json({ error: "Admin password is already configured." }, { status: 403 });
  const rl = rateLimit(`setup:${clientIp(req)}`, 10, 15 * 60_000);
  if (!rl.ok) return Response.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message }, { status: 422 });
  const salt = randomBytes(16).toString("hex");
  const hash = `scrypt:${salt}:${(await scryptAsync(parsed.data.password, salt, 64)).toString("hex")}`;
  return Response.json(
    { hash, authSecret: randomBytes(48).toString("base64url"), email: process.env.ADMIN_EMAIL ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
