import "server-only";
import { getRepo } from "./repository";
import { appointmentSchema, normaliseSaudiMobile, type AppointmentInput } from "./validation";
import { isSlotBookable } from "./availability";
import { adminNumber, patientNumber, sendTemplate, templateVariables } from "./whatsapp";
import type { Appointment, AppointmentStatus, WhatsAppTemplateKey } from "./types";

type Ok<T> = { ok: true; data: T };
type Err = { ok: false; status: number; error: string; fieldErrors?: Record<string, string> };

async function notify(appt: Appointment, key: WhatsAppTemplateKey, to: "patient" | "admin") {
  const repo = await getRepo();
  const wa = await repo.getWhatsApp();
  const number = to === "patient" ? patientNumber(appt) : adminNumber(wa);
  const res = await sendTemplate(wa, key, number, templateVariables(appt));
  await repo.addEvent(appt.id, {
    at: new Date().toISOString(),
    type: res.ok ? "WHATSAPP_SENT" : res.skipped ? "WHATSAPP_SKIPPED" : "WHATSAPP_FAILED",
    note: `${key} → ${to}${res.ok ? "" : `: ${res.error}`}`,
  });
}

export async function createAppointment(input: AppointmentInput): Promise<Ok<Appointment> | Err> {
  const parsed = appointmentSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0] ?? "form")] ??= issue.message;
    return { ok: false, status: 422, error: "Please fix the highlighted fields.", fieldErrors };
  }
  const v = parsed.data;
  if (v.company) return { ok: false, status: 400, error: "Invalid submission." }; // honeypot

  const repo = await getRepo();
  const settings = await repo.getSettings();
  const bookable = await isSlotBookable(settings, v.date, v.time, (d, t) => repo.countActiveInSlot(d, t));
  if (!bookable) return { ok: false, status: 409, error: "That time isn’t available. Please choose another slot.", fieldErrors: { time: "This time isn’t available – please pick another." } };

  const appt = await repo.createAppointment({
    patientName: v.patientName, phone: normaliseSaudiMobile(v.phone)!, email: v.email || null, department: v.department,
    doctor: v.doctor || null, date: v.date, time: v.time, message: v.message || null,
    status: settings.autoApprove ? "APPROVED" : "PENDING",
  });

  // Notifications run after the record is safely stored; failures are logged on the appointment, never lost.
  const wa = await repo.getWhatsApp();
  const jobs: Promise<void>[] = [];
  if (wa.notify.adminOnNewRequest) jobs.push(notify(appt, "admin_new_request", "admin"));
  if (settings.autoApprove && wa.notify.patientOnApproved) jobs.push(notify(appt, "appointment_confirmed", "patient"));
  else if (wa.notify.patientOnReceived) jobs.push(notify(appt, "appointment_received", "patient"));
  await Promise.allSettled(jobs);

  return { ok: true, data: (await repo.getAppointment(appt.id)) ?? appt };
}

const TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ["APPROVED", "REJECTED", "RESCHEDULED", "CANCELLED"],
  APPROVED: ["RESCHEDULED", "CANCELLED"],
  RESCHEDULED: ["APPROVED", "RESCHEDULED", "CANCELLED"],
  REJECTED: [],
  CANCELLED: [],
};

export async function changeStatus(
  id: string,
  next: { status: AppointmentStatus; reason?: string; date?: string; time?: string; notify?: boolean },
): Promise<Ok<Appointment> | Err> {
  const repo = await getRepo();
  const current = await repo.getAppointment(id);
  if (!current) return { ok: false, status: 404, error: "Appointment not found." };
  if (!TRANSITIONS[current.status].includes(next.status))
    return { ok: false, status: 409, error: `This appointment is ${current.status.toLowerCase()} and can’t be changed to ${next.status.toLowerCase()}.` };

  const updated = await repo.updateAppointment(
    id,
    { status: next.status, reason: next.reason ?? null, ...(next.status === "RESCHEDULED" ? { date: next.date, time: next.time } : {}) },
    { at: new Date().toISOString(), type: "STATUS_CHANGED", status: next.status, note: next.reason || undefined },
  );
  if (!updated) return { ok: false, status: 404, error: "Appointment not found." };

  if (next.notify !== false) {
    const wa = await repo.getWhatsApp();
    if (next.status === "APPROVED" && wa.notify.patientOnApproved) await notify(updated, "appointment_confirmed", "patient");
    if (next.status === "RESCHEDULED" && wa.notify.patientOnChange) await notify(updated, "appointment_rescheduled", "patient");
    if ((next.status === "CANCELLED" || next.status === "REJECTED") && wa.notify.patientOnChange) await notify(updated, "appointment_cancelled", "patient");
  }
  return { ok: true, data: (await repo.getAppointment(id))! };
}
