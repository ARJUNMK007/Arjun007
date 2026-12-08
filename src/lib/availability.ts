import type { AppointmentSettings } from "./types";

export const CLINIC_TZ = "Asia/Riyadh";

/** Current date (YYYY-MM-DD) and minutes-since-midnight in the clinic's time zone. */
export function clinicNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return { date: `${get("year")}-${get("month")}-${get("day")}`, minutes: Number(hour) * 60 + Number(get("minute")) };
}

export const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
export const fromMin = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export function addDays(date: string, n: number) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();

export function slotsForDay(settings: AppointmentSettings, date: string): string[] {
  const day = settings.week[weekday(date)];
  if (!day?.open || settings.unavailable.some((u) => u.date === date)) return [];
  const out: string[] = [];
  for (let m = toMin(day.from); m + settings.slotMinutes <= toMin(day.to); m += settings.slotMinutes) out.push(fromMin(m));
  return out;
}

export type DayAvailability = { date: string; slots: { time: string; available: boolean }[]; closedReason?: string };

/**
 * Builds the bookable calendar. `taken(date, time)` returns how many active appointments occupy a slot.
 */
export async function buildAvailability(
  settings: AppointmentSettings,
  taken: (date: string, time: string) => Promise<number>,
  now = new Date(),
): Promise<DayAvailability[]> {
  const { date: today, minutes } = clinicNow(now);
  const earliest = minutes + settings.minNoticeHours * 60;
  const days: DayAvailability[] = [];
  for (let i = 0; i < settings.windowDays; i++) {
    const date = addDays(today, i);
    const blocked = settings.unavailable.find((u) => u.date === date);
    const slots = await Promise.all(
      slotsForDay(settings, date).map(async (time) => {
        const tooSoon = i * 1440 + toMin(time) < earliest;
        const full = (await taken(date, time)) >= settings.maxPerSlot;
        return { time, available: !tooSoon && !full };
      }),
    );
    days.push({ date, slots, closedReason: blocked ? blocked.reason || "Unavailable" : !settings.week[weekday(date)].open ? "Closed" : undefined });
  }
  return days;
}

export async function isSlotBookable(settings: AppointmentSettings, date: string, time: string, taken: (d: string, t: string) => Promise<number>) {
  const days = await buildAvailability(settings, taken);
  return !!days.find((d) => d.date === date)?.slots.find((s) => s.time === time && s.available);
}
