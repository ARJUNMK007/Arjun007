import { z } from "zod";
import { departments, doctors } from "./clinic";
import { APPOINTMENT_STATUSES } from "./types";

const deptSlugs = departments.map((d) => d.slug) as [string, ...string[]];

/** Accepts 05XXXXXXXX, 5XXXXXXXX, +9665XXXXXXXX, 009665XXXXXXXX with spaces/dashes. Returns 05XXXXXXXX. */
export function normaliseSaudiMobile(input: string): string | null {
  const digits = input.replace(/[\s\-()]/g, "").replace(/^\+/, "").replace(/^00/, "");
  let local = digits;
  if (local.startsWith("966")) local = "0" + local.slice(3);
  if (/^5\d{8}$/.test(local)) local = "0" + local;
  return /^05\d{8}$/.test(local) ? local : null;
}

export const toIntlMobile = (local05: string) => "966" + local05.slice(1);

export const appointmentSchema = z
  .object({
    patientName: z.string().trim().min(2, "Please enter the patient’s full name.").max(80, "Name is too long."),
    phone: z
      .string()
      .trim()
      .refine((v) => normaliseSaudiMobile(v) !== null, "Enter a valid Saudi mobile number, e.g. 05XXXXXXXX."),
    email: z
      .string()
      .trim()
      .max(120)
      .refine((v) => v === "" || z.email().safeParse(v).success, "Please enter a valid email address.")
      .optional()
      .default(""),
    department: z.enum(deptSlugs, { message: "Please choose a department." }),
    doctor: z.string().trim().optional().default(""),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date."),
    time: z.string().regex(/^\d{2}:\d{2}$/, "Please choose a preferred time."),
    message: z.string().trim().max(500, "Please keep your message under 500 characters.").optional().default(""),
    /** honeypot – must stay empty */
    company: z.string().max(0).optional().default(""),
  })
  .refine((v) => !v.doctor || doctors.some((d) => d.slug === v.doctor && d.department === v.department), {
    path: ["doctor"],
    message: "Please choose a doctor from the selected department.",
  });

export type AppointmentInput = z.input<typeof appointmentSchema>;
export type AppointmentData = z.output<typeof appointmentSchema>;

export const statusUpdateSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES),
  reason: z.string().trim().max(300).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  notify: z.boolean().optional().default(true),
}).refine((v) => v.status !== "RESCHEDULED" || (v.date && v.time), { message: "A new date and time are required to reschedule.", path: ["date"] });

export const loginSchema = z.object({
  email: z.email("Enter a valid email."),
  password: z.string().min(1, "Enter your password."),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  phone: z.string().trim().refine((v) => normaliseSaudiMobile(v) !== null, "Enter a valid Saudi mobile number (05XXXXXXXX)."),
  topic: z.enum(["general", "packages", "corporate", "feedback"]),
  message: z.string().trim().min(5, "Please write a short message.").max(1000),
  company: z.string().max(0).optional().default(""),
});
export type ContactInput = z.input<typeof contactSchema>;

const hhmm = z.string().regex(/^\d{2}:\d{2}$/);
export const settingsSchema = z.object({
  week: z.array(z.object({ open: z.boolean(), from: hhmm, to: hhmm })).length(7),
  slotMinutes: z.number().int().min(10).max(120),
  maxPerSlot: z.number().int().min(1).max(20),
  windowDays: z.number().int().min(1).max(90),
  minNoticeHours: z.number().int().min(0).max(72),
  unavailable: z.array(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), reason: z.string().max(80) })).max(200),
  autoApprove: z.boolean(),
});
