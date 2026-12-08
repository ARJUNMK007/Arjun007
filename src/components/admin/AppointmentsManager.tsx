"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Ban, Check, Download, Eye, RefreshCw, RotateCcw, Search, X, CalendarDays } from "lucide-react";
import clsx from "clsx";
import { departments, getDepartment, getDoctor } from "@/lib/clinic";
import type { Appointment, AppointmentStatus } from "@/lib/types";
import { Drawer, Modal, StatusBadge, api, statusLabel, useToast } from "./ui";

type Action = "APPROVED" | "REJECTED" | "RESCHEDULED" | "CANCELLED";
const TABS: ("ALL" | AppointmentStatus)[] = ["ALL", "PENDING", "APPROVED", "RESCHEDULED", "CANCELLED", "REJECTED"];
const PAGE = 10;
const ACTIONS: Record<Action, { title: string; cta: string; btn: string; desc: string }> = {
  APPROVED: { title: "Approve appointment?", cta: "Approve & notify", btn: "a-btn-primary", desc: "The patient will receive a WhatsApp confirmation." },
  REJECTED: { title: "Reject this request?", cta: "Reject request", btn: "a-btn-danger-solid", desc: "The request will be closed and the patient informed." },
  RESCHEDULED: { title: "Reschedule appointment", cta: "Save new time", btn: "a-btn-primary", desc: "Choose a new date and time." },
  CANCELLED: { title: "Cancel this appointment?", cta: "Cancel appointment", btn: "a-btn-danger-solid", desc: "The appointment will be cancelled and the patient informed." },
};
const can = (s: AppointmentStatus) => ({
  decide: s === "PENDING",
  change: s === "APPROVED" || s === "RESCHEDULED" || s === "PENDING",
  approve: s === "PENDING" || s === "RESCHEDULED",
});
const fmtDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export function AppointmentsManager({ initial }: { initial: Appointment[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState<(typeof TABS)[number]>((sp.get("status") as AppointmentStatus) || "ALL");
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [dept, setDept] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<string | null>(sp.get("open"));
  const [action, setAction] = useState<{ id: string; type: Action } | null>(null);
  const [form, setForm] = useState({ reason: "", date: "", time: "", notify: true });
  const [busy, setBusy] = useState(false);

  useEffect(() => setRows(initial), [initial]);
  useEffect(() => setPage(1), [tab, q, dept]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => (tab === "ALL" || r.status === tab) && (!dept || r.department === dept) && (!s || `${r.reference} ${r.patientName} ${r.phone}`.toLowerCase().includes(s)));
  }, [rows, tab, q, dept]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const view = filtered.slice((page - 1) * PAGE, page * PAGE);
  const current = rows.find((r) => r.id === detail) ?? null;
  const target = action ? rows.find((r) => r.id === action.id) : null;

  const refresh = async () => {
    setLoading(true);
    try { setRows((await api<{ appointments: Appointment[] }>("/api/appointments")).appointments); }
    catch (e) { toast((e as Error).message, "error"); }
    finally { setLoading(false); }
  };

  const open = (id: string, type: Action) => {
    const r = rows.find((x) => x.id === id);
    setForm({ reason: "", date: r?.date ?? "", time: r?.time ?? "", notify: true });
    setAction({ id, type });
  };

  const submit = async () => {
    if (!action) return;
    if (action.type === "RESCHEDULED" && (!form.date || !form.time)) return toast("Choose a new date and time.", "error");
    setBusy(true);
    try {
      const { appointment } = await api<{ appointment: Appointment }>(`/api/appointments/${action.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: action.type, reason: form.reason || undefined, notify: form.notify, ...(action.type === "RESCHEDULED" ? { date: form.date, time: form.time } : {}) }),
      });
      setRows((rs) => rs.map((r) => (r.id === appointment.id ? appointment : r)));
      const wa = appointment.events.at(-1);
      toast(`${appointment.reference} → ${statusLabel(appointment.status)}${wa?.type === "WHATSAPP_SENT" ? " · WhatsApp sent" : wa?.type === "WHATSAPP_SKIPPED" ? " · WhatsApp not configured" : ""}`);
      setAction(null);
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  };

  const exportCsv = () => {
    const head = ["Reference", "Patient", "Phone", "Email", "Department", "Doctor", "Date", "Time", "Status", "Created"];
    const lines = filtered.map((r) => [r.reference, r.patientName, r.phone, r.email ?? "", getDepartment(r.department)?.name ?? r.department, r.doctor ? getDoctor(r.doctor)?.name ?? "" : "", r.date, r.time, r.status, r.createdAt]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const url = URL.createObjectURL(new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `appointments-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const count = (t: (typeof TABS)[number]) => (t === "ALL" ? rows.length : rows.filter((r) => r.status === t).length);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[26px] font-bold tracking-tight">Appointments</h1><p className="mt-1 text-sm text-ink-2">Review, approve and manage patient appointment requests.</p></div>
        <div className="flex gap-2">
          <button type="button" className="a-btn-ghost" onClick={refresh} disabled={loading}><RefreshCw className={clsx("size-4", loading && "animate-spin")} />Refresh</button>
          <button type="button" className="a-btn-ghost" onClick={exportCsv} disabled={!filtered.length}><Download className="size-4" />Export CSV</button>
        </div>
      </div>

      <section className="panel" aria-label="Appointments">
        <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto border-b border-[#eef2f6] px-5">
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={clsx("flex h-12 items-center gap-2 border-b-2 px-3 text-sm font-semibold whitespace-nowrap", tab === t ? "border-teal text-teal-dark" : "border-transparent text-ink-2 hover:text-ink")}>
              {t === "ALL" ? "All" : statusLabel(t)}
              <span className={clsx("min-w-[22px] rounded-full px-1.5 text-center text-xs leading-5", tab === t ? "bg-teal-tint text-teal-dark" : "bg-slate-100")}>{count(t)}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2.5 border-b border-[#eef2f6] px-5 py-3.5">
          <label className="relative min-w-[220px] flex-1 sm:max-w-[340px]">
            <span className="sr-only">Search appointments</span>
            <Search className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400" aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or reference" className="a-input pl-9" />
          </label>
          <label className="w-full sm:w-[260px]"><span className="sr-only">Department</span>
            <select value={dept} onChange={(e) => setDept(e.target.value)} className="a-input">
              <option value="">All departments</option>
              {departments.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
            </select>
          </label>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3 p-5" aria-busy="true" aria-label="Loading appointments">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skel h-10" />)}
          </div>
        ) : view.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><CalendarDays className="size-6" /></span>
            <h2 className="text-base font-bold">{rows.length ? "No appointments match these filters" : "No appointments yet"}</h2>
            <p className="text-sm text-ink-2">{rows.length ? "Try a different status, department or search term." : "Requests submitted from the booking page will appear here."}</p>
            {rows.length > 0 && <button type="button" className="a-btn-ghost" onClick={() => { setTab("ALL"); setQ(""); setDept(""); }}>Clear filters</button>}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="tbl [&_td]:px-3 [&_th]:px-3">
                <thead><tr>
                  <th scope="col">Appointment ID</th><th scope="col">Patient name</th><th scope="col">Phone</th><th scope="col">Department</th><th scope="col">Doctor</th>
                  <th scope="col">Date</th><th scope="col">Time</th><th scope="col">Status</th><th scope="col" className="!text-right">Actions</th>
                </tr></thead>
                <tbody>
                  {view.map((r) => {
                    const c = can(r.status);
                    return (
                      <tr key={r.id}>
                        <td><button type="button" onClick={() => setDetail(r.id)} className="font-semibold text-teal-dark hover:underline">{r.reference}</button></td>
                        <td className="font-semibold">{r.patientName}</td>
                        <td className="text-slate-600">{r.phone}</td>
                        <td>{getDepartment(r.department)?.short}</td>
                        <td className="text-slate-600">{r.doctor ? getDoctor(r.doctor)?.name : "Any available"}</td>
                        <td>{fmtDate(r.date)}</td>
                        <td>{r.time}</td>
                        <td><StatusBadge status={r.status} /></td>
                        <td className="text-right">
                          <div className="inline-flex gap-1.5">
                            <IconBtn label={`View ${r.reference}`} onClick={() => setDetail(r.id)}><Eye className="size-[15px]" /></IconBtn>
                            {c.approve && <IconBtn tone="ok" label={`Approve ${r.reference}`} onClick={() => open(r.id, "APPROVED")}><Check className="size-[15px]" /></IconBtn>}
                            {c.decide && <IconBtn tone="no" label={`Reject ${r.reference}`} onClick={() => open(r.id, "REJECTED")}><X className="size-[15px]" /></IconBtn>}
                            {c.change && <IconBtn label={`Reschedule ${r.reference}`} onClick={() => open(r.id, "RESCHEDULED")}><RotateCcw className="size-[15px]" /></IconBtn>}
                            {c.change && <IconBtn tone="no" label={`Cancel ${r.reference}`} onClick={() => open(r.id, "CANCELLED")}><Ban className="size-[15px]" /></IconBtn>}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2f6] px-5 py-3.5 text-[13px] text-ink-2">
              <span>Showing {(page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} of {filtered.length}</span>
              <nav aria-label="Pagination" className="flex gap-1.5">
                <button type="button" className="a-btn-ghost h-8" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2).map((p) => (
                  <button key={p} type="button" aria-current={p === page ? "page" : undefined} onClick={() => setPage(p)} className={clsx("a-btn-ghost h-8 min-w-8", p === page && "border-teal text-teal-dark")}>{p}</button>
                ))}
                <button type="button" className="a-btn-ghost h-8" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
              </nav>
            </div>
          </>
        )}
      </section>

      <Modal open={!!action} onClose={() => !busy && setAction(null)} title={action ? ACTIONS[action.type].title : ""} role="alertdialog"
        footer={<>
          <button type="button" className="a-btn-ghost" onClick={() => setAction(null)} disabled={busy}>Back</button>
          {action && <button type="button" className={ACTIONS[action.type].btn} onClick={submit} disabled={busy}>{busy ? "Saving…" : ACTIONS[action.type].cta}</button>}
        </>}>
        {action && target && (
          <div className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-slate-600">{ACTIONS[action.type].desc} <strong className="text-ink">{target.patientName}</strong> ({target.reference}) · {fmtDate(target.date)} at {target.time}.</p>
            {action.type === "RESCHEDULED" && (
              <div className="grid grid-cols-2 gap-3">
                <div><label htmlFor="rs-d" className="a-label">New date</label><input id="rs-d" type="date" className="a-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
                <div><label htmlFor="rs-t" className="a-label">New time</label><input id="rs-t" type="time" step={300} className="a-input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></div>
              </div>
            )}
            {(action.type === "REJECTED" || action.type === "CANCELLED") && (
              <div><label htmlFor="rs-r" className="a-label">Reason (sent to patient)</label><textarea id="rs-r" rows={2} className="a-input" placeholder="Optional" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
            )}
            <label className="flex items-center gap-2.5 text-sm text-slate-700"><input type="checkbox" checked={form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} className="size-4 accent-teal" />Notify patient on WhatsApp</label>
          </div>
        )}
      </Modal>

      <Drawer open={!!current} onClose={() => setDetail(null)} title={current?.reference ?? ""} subtitle="Appointment"
        footer={current && <>
          {can(current.status).approve && <button type="button" className="a-btn-primary flex-1" onClick={() => open(current.id, "APPROVED")}>Approve &amp; notify</button>}
          {can(current.status).decide && <button type="button" className="a-btn-danger" onClick={() => open(current.id, "REJECTED")}>Reject</button>}
          {!can(current.status).decide && can(current.status).change && <button type="button" className="a-btn-ghost flex-1" onClick={() => open(current.id, "RESCHEDULED")}>Reschedule</button>}
          {!can(current.status).decide && can(current.status).change && <button type="button" className="a-btn-danger" onClick={() => open(current.id, "CANCELLED")}>Cancel</button>}
          {!can(current.status).change && <p className="text-sm text-ink-2">This appointment is closed.</p>}
        </>}>
        {current && (
          <div className="flex flex-col gap-6">
            <StatusBadge status={current.status} />
            <dl className="grid grid-cols-[130px_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
              <dt className="text-ink-2">Patient</dt><dd className="font-semibold">{current.patientName}</dd>
              <dt className="text-ink-2">Mobile</dt><dd><a href={`tel:${current.phone}`} className="text-teal">{current.phone}</a></dd>
              <dt className="text-ink-2">Email</dt><dd>{current.email ?? "—"}</dd>
              <dt className="text-ink-2">Department</dt><dd>{getDepartment(current.department)?.name}</dd>
              <dt className="text-ink-2">Doctor</dt><dd>{current.doctor ? getDoctor(current.doctor)?.name : "Any available"}</dd>
              <dt className="text-ink-2">Preferred</dt><dd>{fmtDate(current.date)} · {current.time}</dd>
              <dt className="text-ink-2">Message</dt><dd className="leading-relaxed whitespace-pre-wrap">{current.message ?? "—"}</dd>
              {current.reason && <><dt className="text-ink-2">Reason</dt><dd>{current.reason}</dd></>}
            </dl>
            <div>
              <h3 className="mb-3 text-sm font-bold">Activity</h3>
              <ol className="flex flex-col gap-4 border-l-2 border-[#eef2f6] pl-4 text-[13px]">
                {current.events.map((e, i) => (
                  <li key={i} className="relative">
                    <span className={clsx("absolute top-1 -left-[23px] size-3 rounded-full border-2 border-white", e.type === "WHATSAPP_FAILED" ? "bg-red-500" : e.type === "WHATSAPP_SKIPPED" ? "bg-slate-300" : "bg-teal")} />
                    <strong>{eventLabel(e.type, e.status)}</strong>{e.note && <span className="text-ink-2"> · {e.note}</span>}
                    <div className="mt-0.5 text-slate-400">{new Date(e.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

function eventLabel(t: string, s?: AppointmentStatus) {
  return ({ CREATED: "Request submitted", ADMIN_NOTIFIED: "Admin notified", STATUS_CHANGED: `Status → ${s ? statusLabel(s) : ""}`, WHATSAPP_SENT: "WhatsApp sent", WHATSAPP_FAILED: "WhatsApp failed", WHATSAPP_SKIPPED: "WhatsApp not sent (not configured)" } as Record<string, string>)[t] ?? t;
}

function IconBtn({ children, label, onClick, tone }: { children: React.ReactNode; label: string; onClick: () => void; tone?: "ok" | "no" }) {
  return (
    <button type="button" aria-label={label} title={label.split(" ")[0]} onClick={onClick}
      className={clsx("flex size-[30px] items-center justify-center rounded-lg border border-line bg-white text-slate-600 transition",
        tone === "ok" ? "hover:border-green-600 hover:bg-green-50 hover:text-green-700" : tone === "no" ? "hover:border-red-600 hover:bg-red-50 hover:text-red-700" : "hover:border-teal hover:text-teal")}>
      {children}
    </button>
  );
}

