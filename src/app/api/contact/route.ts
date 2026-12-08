import { contactSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Public contact form. Validates and logs the enquiry server-side.
 * Integration point: forward to the clinic's email or CRM here (e.g. Resend, SES, HubSpot).
 */
export async function POST(req: Request) {
  const rl = rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) return Response.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  const parsed = contactSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return Response.json({ error: "Please fix the highlighted fields.", fieldErrors }, { status: 422 });
  }
  if (parsed.data.company) return Response.json({ error: "Invalid submission." }, { status: 400 });
  console.info("[contact]", { topic: parsed.data.topic, name: parsed.data.name, at: new Date().toISOString() });
  return Response.json({ ok: true }, { status: 201 });
}
