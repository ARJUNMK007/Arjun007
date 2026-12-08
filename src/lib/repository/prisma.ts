// @ts-nocheck – the Prisma client is generated with `npm run db:generate`; this file is only loaded when DATABASE_URL is set.
import "server-only";
import { PrismaClient } from "@prisma/client";
import type { Appointment } from "../types";
import { defaultContent, defaultSettings, defaultWhatsApp } from "../defaults";
import { makeReference, type Repository } from "./index";

const g = globalThis as unknown as { __prisma?: PrismaClient };
const prisma = g.__prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.__prisma = prisma;

const toAppt = (r): Appointment => ({
  id: r.id, reference: r.reference, patientName: r.patientName, phone: r.phone, email: r.email, department: r.department,
  doctor: r.doctor, date: r.date, time: r.time, message: r.message, status: r.status, reason: r.reason,
  createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString(),
  events: (r.events ?? []).map((e) => ({ at: e.at.toISOString(), type: e.type, note: e.note ?? undefined, status: e.status ?? undefined })),
});

async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row ? { ...fallback, ...(row.value as object) } as T : fallback;
}
const setSetting = (key: string, value: unknown) =>
  prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } }).then(() => undefined);

export function createPrismaRepository(): Repository {
  return {
    async listAppointments() {
      const rows = await prisma.appointment.findMany({ orderBy: { createdAt: "desc" }, include: { events: { orderBy: { at: "asc" } } } });
      return rows.map(toAppt);
    },
    async getAppointment(id) {
      const r = await prisma.appointment.findUnique({ where: { id }, include: { events: { orderBy: { at: "asc" } } } });
      return r ? toAppt(r) : null;
    },
    async createAppointment(input) {
      for (let i = 0; i < 5; i++) {
        try {
          const r = await prisma.appointment.create({
            data: { ...input, reference: makeReference(), status: input.status ?? "PENDING", events: { create: [{ type: "CREATED", status: input.status ?? "PENDING" }] } },
            include: { events: true },
          });
          return toAppt(r);
        } catch (e) {
          if (e?.code !== "P2002") throw e; // retry on reference collision
        }
      }
      throw new Error("Could not allocate a reference number");
    },
    async updateAppointment(id, patch, event) {
      const r = await prisma.appointment.update({
        where: { id },
        data: { ...patch, ...(event ? { events: { create: [{ type: event.type, note: event.note, status: event.status }] } } : {}) },
        include: { events: { orderBy: { at: "asc" } } },
      }).catch(() => null);
      return r ? toAppt(r) : null;
    },
    async addEvent(id, event) {
      await prisma.appointmentEvent.create({ data: { appointmentId: id, type: event.type, note: event.note, status: event.status } });
    },
    countActiveInSlot(date, time) {
      return prisma.appointment.count({ where: { date, time, status: { in: ["PENDING", "APPROVED", "RESCHEDULED"] } } });
    },
    getSettings: () => getSetting("appointmentSettings", defaultSettings),
    saveSettings: (v) => setSetting("appointmentSettings", v),
    getWhatsApp: () => getSetting("whatsapp", defaultWhatsApp),
    saveWhatsApp: (v) => setSetting("whatsapp", v),
    getContent: () => getSetting("content", defaultContent),
    saveContent: (v) => setSetting("content", v),
    getDoctorOverrides: () => getSetting("doctorOverrides", {}),
    async saveDoctorOverride(slug, o) {
      const all = await getSetting("doctorOverrides", {});
      await setSetting("doctorOverrides", { ...all, [slug]: { ...all[slug], ...o } });
    },
    getDepartmentOverrides: () => getSetting("departmentOverrides", {}),
    async saveDepartmentOverride(slug, o) {
      const all = await getSetting("departmentOverrides", {});
      await setSetting("departmentOverrides", { ...all, [slug]: { ...all[slug], ...o } });
    },
  };
}
