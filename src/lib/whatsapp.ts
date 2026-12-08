import "server-only";
import type { Appointment, WhatsAppSettings, WhatsAppTemplateKey } from "./types";
import { getDepartment, getDoctor } from "./clinic";
import { toIntlMobile } from "./validation";

/**
 * Meta WhatsApp Cloud API integration point.
 * Credentials are read from server environment variables only and never sent to the browser.
 * Business-initiated messages must use templates approved in Meta Business Manager; the template `name`
 * stored in settings must match the approved template, and its body parameters are sent in VARIABLE_ORDER.
 */
const VARIABLE_ORDER: Record<WhatsAppTemplateKey, string[]> = {
  appointment_received: ["patient_name", "reference"],
  appointment_confirmed: ["patient_name", "reference", "doctor_name", "date", "time"],
  admin_new_request: ["reference", "patient_name", "department", "date", "time"],
  appointment_rescheduled: ["patient_name", "reference", "date", "time"],
  appointment_cancelled: ["patient_name", "reference", "status", "reason"],
  appointment_reminder: ["date", "time", "doctor_name", "reference"],
};

export function isWhatsAppConfigured() {
  return !!(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

export function maskedConfig() {
  const mask = (v?: string) => (v ? `•••• ${v.slice(-4)}` : null);
  return {
    configured: isWhatsAppConfigured(),
    phoneNumberId: mask(process.env.WHATSAPP_PHONE_NUMBER_ID),
    businessAccountId: mask(process.env.WHATSAPP_BUSINESS_ACCOUNT_ID),
    apiVersion: process.env.WHATSAPP_API_VERSION || "v21.0",
  };
}

export function templateVariables(a: Appointment): Record<string, string> {
  const fmtDate = new Date(`${a.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  return {
    patient_name: a.patientName.split(" ")[0],
    reference: a.reference,
    doctor_name: a.doctor ? getDoctor(a.doctor)?.name ?? "our team" : "our team",
    department: getDepartment(a.department)?.name ?? a.department,
    date: fmtDate,
    time: a.time,
    status: a.status.toLowerCase(),
    reason: a.reason ?? "",
  };
}

export function renderPreview(body: string, vars: Record<string, string>) {
  return body.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? `{{${k}}}`);
}

export type SendResult = { ok: true; id: string } | { ok: false; skipped?: boolean; error: string };

export async function sendTemplate(settings: WhatsAppSettings, key: WhatsAppTemplateKey, toIntl: string, vars: Record<string, string>): Promise<SendResult> {
  if (!isWhatsAppConfigured()) return { ok: false, skipped: true, error: "WhatsApp Cloud API is not configured" };
  const tpl = settings.templates[key];
  const version = process.env.WHATSAPP_API_VERSION || "v21.0";
  const url = `https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const body = {
    messaging_product: "whatsapp",
    to: toIntl,
    type: "template",
    template: {
      name: tpl.name,
      language: { code: tpl.language === "ar" ? "ar" : "en" },
      components: [{ type: "body", parameters: VARIABLE_ORDER[key].map((k) => ({ type: "text", text: vars[k] || "-" })) }],
    },
  };
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } };
    if (!res.ok) return { ok: false, error: json.error?.message || `HTTP ${res.status}` };
    return { ok: true, id: json.messages?.[0]?.id ?? "sent" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Network error" };
  }
}

export const patientNumber = (a: Appointment) => toIntlMobile(a.phone);
export const adminNumber = (s: WhatsAppSettings) => process.env.WHATSAPP_ADMIN_NUMBER || s.businessNumber;
