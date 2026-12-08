"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { AppointmentSettings } from "@/lib/types";
import { fromMin, toMin } from "@/lib/availability";
import { Switch, api, useToast } from "./ui";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function SettingsManager({ initial }: { initial: AppointmentSettings }) {
  const toast = useToast();
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [newDate, setNewDate] = useState({ date: "", reason: "" });
  const [previewDay, setPreviewDay] = useState(0);
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);

  const slotsFor = (i: number) => {
    const d = s.week[i];
    if (!d.open) return [];
    const out: string[] = [];
    for (let m = toMin(d.from); m + s.slotMinutes <= toMin(d.to); m += s.slotMinutes) out.push(fromMin(m));
    return out;
  };
  const preview = useMemo(() => slotsFor(previewDay), [s, previewDay]); // eslint-disable-line react-hooks/exhaustive-deps

  const setDay = (i: number, patch: Partial<AppointmentSettings["week"][number]>) => setS({ ...s, week: s.week.map((d, j) => (j === i ? { ...d, ...patch } : d)) });

  const save = async () => {
    setSaving(true);
    try {
      const { settings } = await api<{ settings: AppointmentSettings }>("/api/admin/settings", { method: "PUT", body: JSON.stringify(s) });
      setSaved(settings); setS(settings);
      toast("Appointment settings saved – the booking page now uses them");
    } catch (e) { toast((e as Error).message, "error"); } finally { setSaving(false); }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[26px] font-bold tracking-tight">Appointment settings</h1><p className="mt-1 text-sm text-ink-2">Control when patients can request appointments online.</p></div>
        <div className="flex gap-2">
          {dirty && <button type="button" className="a-btn-ghost" onClick={() => setS(saved)}>Discard</button>}
          <button type="button" className="a-btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? "Saving…" : "Save settings"}</button>
        </div>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          <section className="panel" aria-labelledby="wd-h">
            <div className="panel-h"><h2 id="wd-h" className="panel-t">Working days &amp; hours</h2><span className="text-xs text-ink-2">Clinic time (Asia/Riyadh)</span></div>
            <p className="mx-5 mt-4 rounded-[10px] border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13px] text-amber-900">The clinic profile doesn’t list opening hours. These defaults (09:00–21:00 daily) are placeholders – please set the real hours.</p>
            {s.week.map((d, i) => (
              <div key={i} className="grid grid-cols-[44px_110px_minmax(0,1fr)] items-center gap-4 border-b border-slate-100 px-5 py-3 last:border-0 max-sm:grid-cols-[44px_minmax(0,1fr)]">
                <Switch checked={d.open} onChange={(v) => setDay(i, { open: v })} label={`${DAYS[i]} open`} />
                <span className={`text-sm font-semibold ${d.open ? "" : "text-slate-400"}`}>{DAYS[i]}</span>
                <div className="flex flex-wrap items-center gap-2 max-sm:col-span-2">
                  {d.open ? (
                    <>
                      <input type="time" className="a-input h-9 w-[120px]" aria-label={`${DAYS[i]} opens`} value={d.from} onChange={(e) => setDay(i, { from: e.target.value })} />
                      <span className="text-slate-400">–</span>
                      <input type="time" className="a-input h-9 w-[120px]" aria-label={`${DAYS[i]} closes`} value={d.to} onChange={(e) => setDay(i, { to: e.target.value })} />
                      <span className={`ml-1 text-xs ${d.from >= d.to ? "font-semibold text-red-700" : "text-ink-2"}`}>{d.from >= d.to ? "Closing must be after opening" : `${slotsFor(i).length} slots`}</span>
                    </>
                  ) : <span className="text-[13px] text-slate-400">Closed for online booking</span>}
                </div>
              </div>
            ))}
          </section>
          <section className="panel" aria-labelledby="sl-h">
            <div className="panel-h"><h2 id="sl-h" className="panel-t">Available time slots · preview</h2>
              <select className="a-input h-8 w-[150px]" aria-label="Preview day" value={previewDay} onChange={(e) => setPreviewDay(Number(e.target.value))}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select>
            </div>
            <div className="flex flex-wrap gap-2 p-5">
              {preview.length ? preview.map((t) => <span key={t} className="h-8 rounded-lg border border-[#cfe3e7] bg-surface-2 px-2.5 text-[13px] leading-8 font-medium text-teal-dark">{t}</span>) : <span className="text-sm text-ink-2">Closed on {DAYS[previewDay]}.</span>}
            </div>
          </section>
        </div>
        <div className="flex flex-col gap-6">
          <section className="panel" aria-labelledby="rl-h">
            <div className="panel-h"><h2 id="rl-h" className="panel-t">Slot rules</h2></div>
            <div className="flex flex-col gap-4 p-5">
              <div><span className="a-label">Appointment duration</span>
                <div role="radiogroup" aria-label="Duration" className="inline-flex gap-0.5 rounded-[10px] bg-slate-100 p-[3px]">
                  {[15, 20, 30, 45, 60].map((m) => <button key={m} type="button" role="radio" aria-checked={s.slotMinutes === m} onClick={() => setS({ ...s, slotMinutes: m })} className={`h-8 rounded-lg px-2.5 text-[13px] font-semibold ${s.slotMinutes === m ? "bg-white shadow-sm" : "text-ink-2"}`}>{m} min</button>)}
                </div>
              </div>
              <div><label htmlFor="mx" className="a-label">Max requests per slot</label><input id="mx" type="number" min={1} max={20} className="a-input" value={s.maxPerSlot} onChange={(e) => setS({ ...s, maxPerSlot: Math.max(1, Number(e.target.value) || 1) })} /></div>
              <div><label htmlFor="win" className="a-label">Booking window</label>
                <select id="win" className="a-input" value={s.windowDays} onChange={(e) => setS({ ...s, windowDays: Number(e.target.value) })}>{[7, 14, 30, 60].map((d) => <option key={d} value={d}>{d} days ahead</option>)}</select></div>
              <div><label htmlFor="mn" className="a-label">Minimum notice</label>
                <select id="mn" className="a-input" value={s.minNoticeHours} onChange={(e) => setS({ ...s, minNoticeHours: Number(e.target.value) })}>{[[0, "None"], [1, "1 hour"], [2, "2 hours"], [4, "4 hours"], [24, "Next day"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div className="flex items-center justify-between gap-3 border-t border-[#eef2f6] pt-4">
                <div><div className="text-sm font-semibold">Auto-approve requests</div><div className="text-xs text-ink-2">Off: every request stays Pending until reviewed</div></div>
                <Switch checked={s.autoApprove} onChange={(v) => setS({ ...s, autoApprove: v })} label="Auto-approve requests" />
              </div>
            </div>
          </section>
          <section className="panel" aria-labelledby="un-h">
            <div className="panel-h"><h2 id="un-h" className="panel-t">Unavailable dates</h2></div>
            <div className="flex flex-col gap-3.5 p-5">
              <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (!newDate.date || s.unavailable.some((u) => u.date === newDate.date)) return; setS({ ...s, unavailable: [...s.unavailable, newDate].sort((a, b) => a.date.localeCompare(b.date)) }); setNewDate({ date: "", reason: "" }); }}>
                <input type="date" required aria-label="Date to block" className="a-input w-[160px]" value={newDate.date} onChange={(e) => setNewDate({ ...newDate, date: e.target.value })} />
                <input aria-label="Reason" placeholder="Reason (optional)" maxLength={80} className="a-input min-w-[120px] flex-1" value={newDate.reason} onChange={(e) => setNewDate({ ...newDate, reason: e.target.value })} />
                <button type="submit" className="a-btn-ghost">Add</button>
              </form>
              {s.unavailable.length === 0 ? <p className="text-[13px] text-slate-400">No dates blocked. Add holidays or closures above.</p> : (
                <ul className="flex flex-wrap gap-2">
                  {s.unavailable.map((u) => (
                    <li key={u.date} className="inline-flex h-8 items-center gap-2 rounded-full bg-slate-100 pr-1.5 pl-3 text-[13px]">{u.date}{u.reason && ` · ${u.reason}`}
                      <button type="button" aria-label={`Remove ${u.date}`} onClick={() => setS({ ...s, unavailable: s.unavailable.filter((x) => x.date !== u.date) })} className="flex size-[22px] items-center justify-center rounded-full hover:bg-slate-200"><X className="size-3" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
