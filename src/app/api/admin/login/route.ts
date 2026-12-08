import { cookies } from "next/headers";
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from "@/lib/auth";
import { checkAdminCredentials } from "@/lib/auth-server";
import { loginSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const rl = rateLimit(`login:${clientIp(req)}`, 8, 15 * 60_000);
  if (!rl.ok) return Response.json({ error: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message }, { status: 422 });
  const ok = await checkAdminCredentials(parsed.data.email, parsed.data.password);
  if (!ok) return Response.json({ error: "Incorrect email or password." }, { status: 401 });
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(parsed.data.email), sessionCookieOptions);
  return Response.json({ ok: true });
}
