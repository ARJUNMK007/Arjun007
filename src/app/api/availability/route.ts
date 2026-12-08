import { buildAvailability } from "@/lib/availability";
import { getRepo } from "@/lib/repository";

export const dynamic = "force-dynamic";

/** Public: bookable days and time slots for the booking form. */
export async function GET() {
  const repo = await getRepo();
  const settings = await repo.getSettings();
  const days = await buildAvailability(settings, (d, t) => repo.countActiveInSlot(d, t));
  return Response.json({ days, slotMinutes: settings.slotMinutes }, { headers: { "Cache-Control": "no-store" } });
}
