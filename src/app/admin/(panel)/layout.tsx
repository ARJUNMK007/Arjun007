import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth-server";
import { getRepo } from "@/lib/repository";
import { getDepartment } from "@/lib/clinic";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  const all = await (await getRepo()).listAppointments();
  const pending = all.filter((a) => a.status === "PENDING");
  const recent = pending.slice(0, 5).map((a) => ({ id: a.id, reference: a.reference, patientName: a.patientName, department: getDepartment(a.department)?.short ?? a.department, createdAt: a.createdAt }));
  return (
    <Suspense>
      <AdminShell user={session.sub} pending={pending.length} recent={recent}>{children}</AdminShell>
    </Suspense>
  );
}
