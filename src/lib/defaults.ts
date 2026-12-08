import type { AppointmentSettings, SiteContent, WhatsAppSettings } from "./types";
import { clinic } from "./clinic";

/**
 * Default appointment settings. The clinic profile does not state opening hours,
 * so these are placeholders for the admin to set in Admin › Appointment settings.
 */
export const defaultSettings: AppointmentSettings = {
  week: Array.from({ length: 7 }, () => ({ open: true, from: "09:00", to: "21:00" })),
  slotMinutes: 30,
  maxPerSlot: 2,
  windowDays: 14,
  minNoticeHours: 2,
  unavailable: [],
  autoApprove: false,
};

export const defaultWhatsApp: WhatsAppSettings = {
  businessNumber: clinic.whatsappIntl,
  notify: { adminOnNewRequest: true, patientOnReceived: true, patientOnApproved: true, patientOnChange: true, reminder24h: false },
  templates: {
    appointment_received: { name: "appointment_received", language: "en", body: "Hello {{patient_name}}, we have received your appointment request ({{reference}}). Our team will confirm shortly." },
    appointment_confirmed: { name: "appointment_confirmed", language: "en", body: "Hello {{patient_name}}, your appointment at Ibn Sina Pro Care Clinic is confirmed.\n\nRef: {{reference}}\nDoctor: {{doctor_name}}\nDate: {{date}} at {{time}}\n\nLocation: Al Oudabaa St, Aziziyah, Jeddah.\nTo reschedule, reply to this message or call 05 06 07 15 55." },
    admin_new_request: { name: "admin_new_request", language: "en", body: "New appointment request {{reference}} — {{patient_name}}, {{department}}, {{date}} {{time}}. Review it in the admin dashboard." },
    appointment_rescheduled: { name: "appointment_rescheduled", language: "en", body: "Hello {{patient_name}}, your appointment {{reference}} has been moved to {{date}} at {{time}}." },
    appointment_cancelled: { name: "appointment_cancelled", language: "en", body: "Hello {{patient_name}}, your appointment {{reference}} has been {{status}}. {{reason}} Please call 05 06 07 15 55 for help." },
    appointment_reminder: { name: "appointment_reminder", language: "en", body: "Reminder: you have an appointment tomorrow, {{date}} at {{time}}, with {{doctor_name}}. Ref {{reference}}." },
  },
};

export const defaultContent: SiteContent = {
  heroHeading: "Your Health, Our Priority.",
  heroText: "Comprehensive healthcare, experienced specialists, and patient-centred care for you and your family.",
  heroHeadingAr: "صحتك، أولويتنا.",
  heroTextAr: "رعاية صحية متكاملة، وأطباء متخصصون ذوو خبرة، ورعاية تضع المريض في قلب اهتمامها لك ولعائلتك.",
  hiddenSections: [],
  packagePrices: {},
};
