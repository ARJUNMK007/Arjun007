import { changeStatus } from "@/lib/appointments";
import { requireAdmin } from "@/lib/auth-server";
import { getRepo } from "@/lib/repository";
import { statusUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const a = await (await getRepo()).getAppointment((await params).id);
  return a ? Response.json({ appointment: a }) : Response.json({ error: "Not found" }, { status: 404 });
}

/** Admin: approve / reject / reschedule / cancel. */
export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = statusUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 422 });
  const result = await changeStatus((await params).id, parsed.data);
  return result.ok ? Response.json({ appointment: result.data }) : Response.json({ error: result.error }, { status: result.status });
}
