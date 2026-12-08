import { createAppointment } from "@/lib/appointments";
import { requireAdmin } from "@/lib/auth-server";
import { getRepo } from "@/lib/repository";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** Public: patient submits an appointment request. */
export async function POST(req: Request) {
  const rl = rateLimit(`appt:${clientIp(req)}`, 6, 10 * 60_000);
  if (!rl.ok) return Response.json({ error: "Too many requests. Please try again shortly." }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Invalid request." }, { status: 400 });

  const result = await createAppointment(body);
  if (!result.ok) return Response.json({ error: result.error, fieldErrors: result.fieldErrors }, { status: result.status });

  const a = result.data;
  // Only what the patient needs back – no internal data.
  return Response.json({ reference: a.reference, status: a.status, date: a.date, time: a.time }, { status: 201 });
}

/** Admin: list appointments. */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const list = await (await getRepo()).listAppointments();
  return Response.json({ appointments: list });
}
