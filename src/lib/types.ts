export const APPOINTMENT_STATUSES = ["PENDING", "APPROVED", "REJECTED", "RESCHEDULED", "CANCELLED"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export type AppointmentEvent = {
  at: string; // ISO
  type: "CREATED" | "ADMIN_NOTIFIED" | "STATUS_CHANGED" | "WHATSAPP_SENT" | "WHATSAPP_FAILED" | "WHATSAPP_SKIPPED";
  note?: string;
  status?: AppointmentStatus;
};

export type Appointment = {
  id: string;
  reference: string;
  patientName: string;
  phone: string; // normalised 05XXXXXXXX
  email: string | null;
  department: string; // slug
  doctor: string | null; // slug
  date: string; // YYYY-MM-DD (clinic local)
  time: string; // HH:MM
  message: string | null;
  status: AppointmentStatus;
  reason: string | null;
  createdAt: string;
  updatedAt: string;
  events: AppointmentEvent[];
};

export type DaySchedule = { open: boolean; from: string; to: string };

export type AppointmentSettings = {
  /** index 0 = Sunday … 6 = Saturday */
  week: DaySchedule[];
  slotMinutes: number;
  maxPerSlot: number;
  windowDays: number;
  minNoticeHours: number;
  unavailable: { date: string; reason: string }[];
  autoApprove: boolean;
};

export type WhatsAppTemplateKey = "appointment_received" | "appointment_confirmed" | "admin_new_request" | "appointment_rescheduled" | "appointment_cancelled" | "appointment_reminder";

export type WhatsAppSettings = {
  businessNumber: string;
  notify: {
    adminOnNewRequest: boolean;
    patientOnReceived: boolean;
    patientOnApproved: boolean;
    patientOnChange: boolean;
    reminder24h: boolean;
  };
  /** Meta-approved template names and the local preview text with {{variables}}. */
  templates: Record<WhatsAppTemplateKey, { name: string; language: "en" | "ar"; body: string }>;
};

export type DoctorOverride = { published?: boolean; bio?: string | null; qualifications?: string[]; image?: string; role?: string };
export type DepartmentOverride = { published?: boolean; tagline?: string; intro?: string; image?: string };

export type SiteContent = {
  heroHeading: string;
  heroText: string;
  heroHeadingAr: string;
  heroTextAr: string;
  hiddenSections: string[];
  packagePrices: Record<string, number | null>;
};
