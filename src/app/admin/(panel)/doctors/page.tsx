import type { Metadata } from "next";
import { getDoctors } from "@/lib/content";
import { DoctorsManager } from "@/components/admin/DoctorsManager";

export const metadata: Metadata = { title: "Doctors" };

export default async function AdminDoctorsPage() {
  return <DoctorsManager initial={await getDoctors({ includeHidden: true })} />;
}
