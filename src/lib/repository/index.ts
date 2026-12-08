import "server-only";
import type {
  Appointment, AppointmentEvent, AppointmentSettings, DepartmentOverride, DoctorOverride, SiteContent, WhatsAppSettings,
} from "../types";

export type NewAppointment = Omit<Appointment, "id" | "reference" | "createdAt" | "updatedAt" | "events" | "status" | "reason"> & {
  status?: Appointment["status"];
};
export type AppointmentPatch = Partial<Pick<Appointment, "status" | "reason" | "date" | "time">>;

export interface Repository {
  listAppointments(): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | null>;
  createAppointment(input: NewAppointment): Promise<Appointment>;
  updateAppointment(id: string, patch: AppointmentPatch, event?: AppointmentEvent): Promise<Appointment | null>;
  addEvent(id: string, event: AppointmentEvent): Promise<void>;
  countActiveInSlot(date: string, time: string): Promise<number>;

  getSettings(): Promise<AppointmentSettings>;
  saveSettings(s: AppointmentSettings): Promise<void>;
  getWhatsApp(): Promise<WhatsAppSettings>;
  saveWhatsApp(s: WhatsAppSettings): Promise<void>;
  getContent(): Promise<SiteContent>;
  saveContent(c: SiteContent): Promise<void>;
  getDoctorOverrides(): Promise<Record<string, DoctorOverride>>;
  saveDoctorOverride(slug: string, o: DoctorOverride): Promise<void>;
  getDepartmentOverrides(): Promise<Record<string, DepartmentOverride>>;
  saveDepartmentOverride(slug: string, o: DepartmentOverride): Promise<void>;
}

let repo: Promise<Repository> | null = null;

/**
 * Uses PostgreSQL through Prisma when DATABASE_URL is set (run `npm run db:generate` first),
 * otherwise a JSON file store – fine for local development and demos, not for production on serverless hosts.
 */
export function getRepo(): Promise<Repository> {
  if (!repo) {
    repo = process.env.DATABASE_URL
      ? import("./prisma").then((m) => m.createPrismaRepository())
      : import("./file").then((m) => m.createFileRepository());
  }
  return repo;
}

/** Human-friendly reference, e.g. ISPC-261208-4821 */
export function makeReference(now = new Date()) {
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ISPC-${y}${m}${d}-${rand}`;
}
