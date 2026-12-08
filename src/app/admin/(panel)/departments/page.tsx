import type { Metadata } from "next";
import { getDepartments, getDoctors } from "@/lib/content";
import { DepartmentsManager } from "@/components/admin/DepartmentsManager";

export const metadata: Metadata = { title: "Departments" };

export default async function AdminDepartmentsPage() {
  const [depts, doctors] = await Promise.all([getDepartments({ includeHidden: true }), getDoctors({ includeHidden: true })]);
  return <DepartmentsManager initial={depts.map((d) => ({ ...d, doctorCount: doctors.filter((x) => x.department === d.slug).length }))} />;
}
