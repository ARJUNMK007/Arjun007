import type { Metadata } from "next";
import { getRepo } from "@/lib/repository";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const metadata: Metadata = { title: "Appointment settings" };

export default async function AppointmentSettingsPage() {
  return <SettingsManager initial={await (await getRepo()).getSettings()} />;
}
