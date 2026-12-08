"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { departments, type Doctor } from "@/lib/clinic";
import { DoctorCard } from "./ui";

const FILTERS = [
  { key: "all", label: "All doctors" },
  { key: "medical", label: "Medical team" },
  { key: "dental", label: "Dental team" },
  { key: "internal-medicine", label: "Internal Medicine" },
  { key: "obstetrics-gynecology", label: "OB / GYN" },
];

export function DoctorDirectory({ doctors }: { doctors: Doctor[] }) {
  const [f, setF] = useState("all");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return doctors.filter((d) => {
      const dept = departments.find((x) => x.slug === d.department)?.name ?? "";
      const okF = f === "all" || d.team === f || d.department === f;
      const okQ = !s || `${d.name} ${d.role} ${dept}`.toLowerCase().includes(s);
      return okF && okQ;
    });
  }, [f, q, doctors]);

  return (
    <div>
      <div className="sticky top-[96px] z-10 mb-10 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-line bg-white/95 p-3 shadow-[0_20px_40px_-36px_rgb(20_84_91/0.5)] backdrop-blur">
        <div role="group" aria-label="Filter by team" className="flex flex-wrap gap-2">
          {FILTERS.map((x) => (
            <button key={x.key} type="button" className="pill" aria-pressed={f === x.key} onClick={() => setF(x.key)}>{x.label}</button>
          ))}
        </div>
        <label className="relative w-full sm:max-w-[340px] sm:flex-1">
          <span className="sr-only">Search doctors</span>
          <Search className="pointer-events-none absolute top-3 left-4 size-[18px] text-ink-2" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or speciality"
            className="input h-[42px] rounded-full pl-11" />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">{list.length} doctors shown</p>
      {list.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-[#d5e3e6] px-6 py-20 text-center text-ink-2">
          <h2 className="mb-2 text-[22px] font-bold text-ink">No doctors match your search</h2>
          <p>Try another name or clear the filters.</p>
          <button type="button" className="btn-ghost mt-6" onClick={() => { setF("all"); setQ(""); }}>Clear filters</button>
        </div>
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((d) => <DoctorCard key={d.slug} d={d} />)}
        </div>
      )}
    </div>
  );
}
