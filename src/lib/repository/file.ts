import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Appointment, AppointmentSettings, DepartmentOverride, DoctorOverride, SiteContent, WhatsAppSettings } from "../types";
import { defaultContent, defaultSettings, defaultWhatsApp } from "../defaults";
import { makeReference, type Repository } from "./index";
import { demoAppointments } from "./demo";

type Store = {
  appointments: Appointment[];
  settings: AppointmentSettings;
  whatsapp: WhatsAppSettings;
  content: SiteContent;
  doctors: Record<string, DoctorOverride>;
  departments: Record<string, DepartmentOverride>;
};

const DIR = process.env.DATA_DIR || (process.env.VERCEL ? "/tmp/ispc-data" : path.join(process.cwd(), ".data"));
const FILE = path.join(DIR, "store.json");

let cache: Store | null = null;
let loading: Promise<Store> | null = null;
let chain: Promise<unknown> = Promise.resolve();

function load(): Promise<Store> {
  if (cache) return Promise.resolve(cache);
  loading ??= readStore().then((s) => (cache = s));
  return loading;
}

async function readStore(): Promise<Store> {
  try {
    const raw = JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<Store>;
    return {
      appointments: raw.appointments ?? [],
      settings: { ...defaultSettings, ...raw.settings },
      whatsapp: { ...defaultWhatsApp, ...raw.whatsapp, notify: { ...defaultWhatsApp.notify, ...raw.whatsapp?.notify }, templates: { ...defaultWhatsApp.templates, ...raw.whatsapp?.templates } },
      content: { ...defaultContent, ...raw.content },
      doctors: raw.doctors ?? {},
      departments: raw.departments ?? {},
    };
  } catch {
    const fresh: Store = {
      appointments: process.env.DEMO_DATA === "true" ? demoAppointments() : [],
      settings: defaultSettings, whatsapp: defaultWhatsApp, content: defaultContent, doctors: {}, departments: {},
    };
    if (fresh.appointments.length) await persist(fresh).catch(() => undefined);
    return fresh;
  }
}

async function persist(s: Store) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.${randomUUID()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(s, null, 2));
  await fs.rename(tmp, FILE);
}

/** Serialise writes so concurrent requests can't clobber each other. */
function write<T>(fn: (s: Store) => T | Promise<T>): Promise<T> {
  const next = chain.then(async () => {
    const s = await load();
    const result = await fn(s);
    await persist(s);
    return result;
  });
  chain = next.catch(() => undefined);
  return next;
}

const ACTIVE = new Set(["PENDING", "APPROVED", "RESCHEDULED"]);

export function createFileRepository(): Repository {
  return {
    async listAppointments() {
      const s = await load();
      return [...s.appointments].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async getAppointment(id) {
      return (await load()).appointments.find((a) => a.id === id) ?? null;
    },
    createAppointment(input) {
      return write((s) => {
        const now = new Date().toISOString();
        let reference = makeReference();
        while (s.appointments.some((a) => a.reference === reference)) reference = makeReference();
        const appt: Appointment = {
          ...input, id: randomUUID(), reference, status: input.status ?? "PENDING", reason: null,
          createdAt: now, updatedAt: now, events: [{ at: now, type: "CREATED", status: input.status ?? "PENDING" }],
        };
        s.appointments.push(appt);
        return appt;
      });
    },
    updateAppointment(id, patch, event) {
      return write((s) => {
        const a = s.appointments.find((x) => x.id === id);
        if (!a) return null;
        Object.assign(a, patch, { updatedAt: new Date().toISOString() });
        if (event) a.events.push(event);
        return a;
      });
    },
    async addEvent(id, event) {
      await write((s) => { s.appointments.find((x) => x.id === id)?.events.push(event); });
    },
    async countActiveInSlot(date, time) {
      return (await load()).appointments.filter((a) => a.date === date && a.time === time && ACTIVE.has(a.status)).length;
    },
    async getSettings() { return (await load()).settings; },
    async saveSettings(v) { await write((s) => { s.settings = v; }); },
    async getWhatsApp() { return (await load()).whatsapp; },
    async saveWhatsApp(v) { await write((s) => { s.whatsapp = v; }); },
    async getContent() { return (await load()).content; },
    async saveContent(v) { await write((s) => { s.content = v; }); },
    async getDoctorOverrides() { return (await load()).doctors; },
    async saveDoctorOverride(slug, o) { await write((s) => { s.doctors[slug] = { ...s.doctors[slug], ...o }; }); },
    async getDepartmentOverrides() { return (await load()).departments; },
    async saveDepartmentOverride(slug, o) { await write((s) => { s.departments[slug] = { ...s.departments[slug], ...o }; }); },
  };
}
