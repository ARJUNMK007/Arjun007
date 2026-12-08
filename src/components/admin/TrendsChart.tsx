"use client";

import { useMemo, useState } from "react";

const RANGES = [{ k: 7, l: "7 days" }, { k: 30, l: "30 days" }, { k: 90, l: "90 days" }] as const;

export function TrendsChart({ data }: { data: { created: string; approved: boolean }[] }) {
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const bars = useMemo(() => {
    const bucket = range === 7 ? 1 : range === 30 ? 3 : 7;
    const n = Math.ceil(range / bucket);
    const today = new Date(); today.setHours(12, 0, 0, 0);
    return Array.from({ length: n }, (_, i) => {
      const end = new Date(today); end.setDate(end.getDate() - (n - 1 - i) * bucket);
      const start = new Date(end); start.setDate(start.getDate() - bucket + 1);
      const s = start.toISOString().slice(0, 10), e = end.toISOString().slice(0, 10);
      const inRange = data.filter((d) => d.created >= s && d.created <= e);
      return {
        label: bucket === 1 ? end.toLocaleDateString("en-GB", { weekday: "short" }) : end.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
        requests: inRange.length, approved: inRange.filter((d) => d.approved).length,
      };
    });
  }, [data, range]);
  const max = Math.max(4, ...bars.map((b) => b.requests));
  const total = bars.reduce((s, b) => s + b.requests, 0);

  return (
    <section className="panel" aria-labelledby="tr-h">
      <div className="panel-h">
        <div><h2 id="tr-h" className="panel-t">Appointment requests</h2><p className="mt-0.5 text-xs text-ink-2">{total} in the last {range} days</p></div>
        <div className="flex items-center gap-4">
          <div className="hidden gap-4 text-xs text-ink-2 sm:flex">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-teal" />Requests</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-teal-light" />Approved</span>
          </div>
          <div role="group" aria-label="Range" className="inline-flex gap-0.5 rounded-[10px] bg-slate-100 p-[3px]">
            {RANGES.map((r) => (
              <button key={r.k} type="button" aria-pressed={range === r.k} onClick={() => setRange(r.k)}
                className={`h-8 rounded-lg px-3 text-[13px] font-semibold ${range === r.k ? "bg-white text-ink shadow-sm" : "text-ink-2"}`}>{r.l}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="px-5 pt-5 pb-4">
        <div className="flex gap-3">
          <div className="flex h-[240px] w-6 flex-col justify-between text-right text-[11px] text-slate-400" aria-hidden="true"><span>{max}</span><span>{Math.round(max / 2)}</span><span>0</span></div>
          <div className="relative flex h-[240px] flex-1 items-end gap-2 border-b border-line bg-[linear-gradient(#f1f5f9_1px,transparent_1px)] bg-[size:100%_120px]"
            role="img" aria-label={`Bar chart of appointment requests over the last ${range} days`}>
            {bars.map((b, i) => (
              <div key={i} className="group relative flex h-full flex-1 items-end gap-[3px]">
                <div className="flex-1 rounded-t bg-teal transition-colors group-hover:bg-teal-dark" style={{ height: `${(b.requests / max) * 100}%` }} />
                <div className="flex-1 rounded-t bg-teal-light" style={{ height: `${(b.approved / max) * 100}%` }} />
                <div className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 rounded-md bg-slate-900 px-2 py-1 text-[11px] whitespace-nowrap text-white group-hover:block">{b.requests} requests · {b.approved} approved</div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 ml-9 flex gap-2" aria-hidden="true">{bars.map((b, i) => <span key={i} className="flex-1 truncate text-center text-[11px] text-slate-400">{bars.length > 12 && i % 2 ? "" : b.label}</span>)}</div>
      </div>
    </section>
  );
}
