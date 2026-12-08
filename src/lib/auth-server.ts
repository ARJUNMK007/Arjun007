import "server-only";
import { cookies } from "next/headers";
import { scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { SESSION_COOKIE, verifySessionToken } from "./auth";

const scryptAsync = promisify(scrypt) as (pw: string, salt: string, len: number) => Promise<Buffer>;

/** Hash format: scrypt:<salt>:<hexhash> (no `$`, so .env variable expansion can’t mangle it). Create one with `npm run hash-password -- "your password"`. */
export async function verifyPassword(password: string, stored: string | undefined) {
  if (!stored) return false;
  const [algo, salt, hex] = stored.trim().split(":");
  if (algo !== "scrypt" || !salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = await scryptAsync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function checkAdminCredentials(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!adminEmail || !hash) {
    // Development convenience only – never active in production.
    if (process.env.NODE_ENV !== "production") return email === "admin@example.com" && password === "admin123";
    return false;
  }
  const okEmail = email.trim().toLowerCase() === adminEmail.trim().toLowerCase();
  const okPw = await verifyPassword(password, hash);
  return okEmail && okPw;
}

export async function getSession() {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

/** Use in admin API routes. Returns null when authorised, or a 401 Response. */
export async function requireAdmin(): Promise<Response | null> {
  const s = await getSession();
  return s ? null : Response.json({ error: "Unauthorised" }, { status: 401 });
}
