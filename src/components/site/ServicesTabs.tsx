"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";
import { departments } from "@/lib/clinic";

export function ServicesTabs() {
  const [active, setActive] = useState(0);
  const id = useId();
  const d = departments[active];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowDown" ? 1 : -1) + departments.length) % departments.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-12">
      <div role="tablist" aria-label="Departments" aria-orientation="vertical" onKeyDown={onKey}
        className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {departments.map((dep, i) => (
          <button
            key={dep.slug} id={`${id}-tab-${i}`} type="button" role="tab"
            aria-selected={active === i} aria-controls={`${id}-panel`} tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={clsx(
              "shrink-0 rounded-[14px] border px-5 py-4 text-left text-base font-semibold whitespace-nowrap transition lg:whitespace-normal",
              active === i ? "border-white bg-white text-teal-dark" : "border-white/15 text-[#d8eff2] hover:bg-white/5",
            )}
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {dep.name}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`}
        className="flex flex-col gap-7 rounded-[var(--radius-lg)] bg-white p-6 text-ink md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">{d.name}</h3>
          <Link href={`/departments/${d.slug}`} className="text-[15px] font-semibold text-teal hover:text-teal-dark">Explore department →</Link>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={d.slug}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}
            className="grid gap-5 sm:grid-cols-2"
          >
            {d.services.map((s) => (
              <div key={s.title} className="flex flex-col gap-2 rounded-[18px] bg-surface-2 p-[22px]">
                <div className="flex items-center gap-2.5">
                  <span className="size-2 shrink-0 rounded-full bg-teal" aria-hidden="true" />
                  <h4 className="text-base leading-snug font-bold">{s.title}</h4>
                </div>
                <p className="text-sm leading-relaxed text-ink-2">{s.description}</p>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
