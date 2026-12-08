import type { Metadata } from "next";
import { getRepo } from "@/lib/repository";
import { AppointmentsManager } from "@/components/admin/AppointmentsManager";

export const metadata: Metadata = { title: "Appointments" };

export default async function AppointmentsPage() {
  const list = await (await getRepo()).listAppointments();
  return <AppointmentsManager initial={list} />;
}
