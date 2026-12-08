import type { Metadata } from "next";
import Link from "next/link";
import { Building2, CalendarDays, Check, Clock, MessageCircle, Plus, Stethoscope, X } from "lucide-react";
import { getRepo } from "@/lib/repository";
import { getDepartments, getDoctors } from "@/lib/content";
import { departments as allDepts, getDepartment, getDoctor } from "@/lib/clinic";
import { clinicNow } from "@/lib/availability";
import { StatusBadge } from "@/components/admin/ui";
import { TrendsChart } from "@/components/admin/TrendsChart";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [appts, doctors, depts] = await Promise.all([(await getRepo()).listAppointments(), getDoctors({ includeHidden: true }), getDepartments({ includeHidden: true })]);
  const { date: today } = clinicNow();
  const count = (s: string) => appts.filter((a) => a.status === s).length;
  const thisMonth = appts.filter((a) => a.date.slice(0, 7) === today.slice(0, 7));
  const kpis = [
    { label: "Total appointments", value: appts.length, note: `${thisMonth.length} this month`, icon: CalendarDays, cls: "bg-teal-tint text-teal" },
    { label: "Pending", value: count("PENDING"), note: "Needs review", icon: Clock, cls: "bg-amber-100 text-amber-900" },
    { label: "Approved", value: count("APPROVED") + count("RESCHEDULED"), note: "Confirmed or rescheduled", icon: Check, cls: "bg-green-100 text-green-800" },
    { label: "Cancelled", value: count("CANCELLED") + count("REJECTED"), note: "Cancelled or rejected", icon: X, cls: "bg-slate-100 text-slate-600" },
    { label: "Total doctors", value: doctors.length, note: `${doctors.filter((d) => d.published).length} on website`, icon: Stethoscope, cls: "bg-teal-tint text-teal" },
    { label: "Departments", value: depts.length, note: `${depts.filter((d) => d.published).length} published`, icon: Building2, cls: "bg-teal-tint text-teal" },
  ];
  const upcoming = appts.filter((a) => a.date === today && (a.status === "APPROVED" || a.status === "RESCHEDULED" || a.status === "PENDING")).sort((a, b) => a.time.localeCompare(b.time)).slice(0, 6);
  const recent = appts.slice(0, 6);
  const byDept = allDepts.map((d) => ({ name: d.name, n: thisMonth.filter((a) => a.department === d.slug).length })).sort((a, b) => b.n - a.n);
  const maxDept = Math.max(1, ...byDept.map((d) => d.n));
  const series = appts.map((a) => ({ created: a.createdAt.slice(0, 10), approved: a.status === "APPROVED" || a.status === "RESCHEDULED" }));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[26px] font-bold tracking-tight">Dashboard</h1><p className="mt-1 text-sm text-ink-2">Here’s what’s happening at Ibn Sina Pro Care today.</p></div>
        <Link href="/admin/appointments?status=PENDING" className="a-btn-primary"><Clock className="size-4" />Review pending ({count("PENDING")})</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {kpis.map((k) => (
          <div key={k.label} className="panel flex flex-col gap-2.5 p-[18px]">
            <div className="flex items-center justify-between"><span className="text-[13px] font-medium text-ink-2">{k.label}</span><span className={`flex size-[30px] items-center justify-center rounded-[9px] ${k.cls}`}><k.icon className="size-[15px]" /></span></div>
            <div className="text-[28px] leading-none font-extrabold tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>{k.value}</div>
            <div className="text-xs font-medium text-ink-2">{k.note}</div>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <TrendsChart data={series} />
        <section className="panel" aria-labelledby="up-h">
          <div className="panel-h"><h2 id="up-h" className="panel-t">Today’s appointments</h2><Link href="/admin/appointments" className="text-[13px] font-semibold text-teal">View all</Link></div>
          {upcoming.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-2">No appointments scheduled for today.</p>
          ) : (
            <ol className="px-5 pt-2 pb-4">
              {upcoming.map((u) => (
                <li key={u.id} className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-100 py-3 last:border-0">
                  <span className="text-sm font-bold text-teal-dark">{u.time}</span>
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{u.patientName}</span><span className="block truncate text-xs text-ink-2">{u.doctor ? getDoctor(u.doctor)?.name : getDepartment(u.department)?.name}</span></span>
                  <StatusBadge status={u.status} />
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="panel" aria-labelledby="rc-h">
          <div className="panel-h"><h2 id="rc-h" className="panel-t">Recent appointment requests</h2><Link href="/admin/appointments" className="a-btn-ghost h-8 text-[13px]">Manage appointments</Link></div>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center"><CalendarDays className="size-8 text-slate-300" /><p className="text-sm font-semibold">No appointment requests yet</p><p className="text-sm text-ink-2">Requests submitted on the website will appear here.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead><tr><th scope="col">Reference</th><th scope="col">Patient</th><th scope="col">Department</th><th scope="col">Requested for</th><th scope="col">Status</th></tr></thead>
                <tbody>
                  {recent.map((r) => (
                    <tr key={r.id}>
                      <td><Link href={`/admin/appointments?open=${r.id}`} className="font-semibold text-teal-dark hover:underline">{r.reference}</Link></td>
                      <td><div className="font-semibold">{r.patientName}</div><div className="text-xs text-ink-2">{r.phone}</div></td>
                      <td>{getDepartment(r.department)?.name}</td>
                      <td>{new Date(`${r.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })} · {r.time}</td>
                      <td><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <div className="flex flex-col gap-6">
          <section className="panel" aria-labelledby="ds-h">
            <div className="panel-h"><h2 id="ds-h" className="panel-t">By department · this month</h2></div>
            <div className="flex flex-col gap-3.5 px-5 pt-4 pb-5">
              {byDept.slice(0, 8).map((d) => (
                <div key={d.name} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[13px]"><span>{d.name}</span><span className="font-semibold">{d.n}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal" style={{ width: `${(d.n / maxDept) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </section>
          <section className="panel" aria-labelledby="qa-h">
            <div className="panel-h"><h2 id="qa-h" className="panel-t">Quick actions</h2></div>
            <div className="grid grid-cols-2 gap-2.5 p-4">
              {[["/admin/doctors", "Edit doctors", Stethoscope], ["/admin/appointment-settings", "Working hours", Clock], ["/admin/content", "Edit homepage", Plus], ["/admin/whatsapp", "WhatsApp", MessageCircle]].map(([href, label, I]) => {
                const Icon = I as typeof Clock;
                return <Link key={href as string} href={href as string} className="flex items-center gap-3 rounded-xl border border-[#eef2f6] p-3.5 text-sm font-semibold transition hover:border-teal-light hover:bg-[#fafdfd]"><Icon className="size-4 text-teal" />{label as string}</Link>;
              })}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
