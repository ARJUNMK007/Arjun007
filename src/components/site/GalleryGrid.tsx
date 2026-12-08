"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { gallery, type GalleryItem } from "@/lib/clinic";

const CATS = [
  { key: "all", label: "All" },
  { key: "facilities", label: "Facilities" },
  { key: "team", label: "Our team" },
  { key: "care", label: "Patient care" },
] as const;
const HEIGHTS = ["h-[360px]", "h-[460px]", "h-[260px]", "h-[420px]", "h-[300px]", "h-[380px]", "h-[240px]"];

export function GalleryGrid({ limit, showFilters = true }: { limit?: number; showFilters?: boolean }) {
  const [cat, setCat] = useState<(typeof CATS)[number]["key"]>("all");
  const [idx, setIdx] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const items: GalleryItem[] = gallery.filter((g) => cat === "all" || g.category === cat).slice(0, limit);
  const n = items.length;
  const close = useCallback(() => { setIdx(null); lastFocus.current?.focus(); }, []);

  useEffect(() => {
    if (idx === null) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setIdx((i) => (i === null ? i : (i + 1) % n));
      if (e.key === "ArrowLeft") setIdx((i) => (i === null ? i : (i - 1 + n) % n));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [idx, n, close]);

  return (
    <div>
      {showFilters && (
        <div role="group" aria-label="Filter gallery" className="mb-8 flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button key={c.key} type="button" className="pill" aria-pressed={cat === c.key} onClick={() => setCat(c.key)}>
              {c.label}
            </button>
          ))}
        </div>
      )}
      <motion.div layout className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        <AnimatePresence>
          {items.map((g, i) => (
            <motion.button
              layout key={g.src} type="button"
              initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              onClick={(e) => { lastFocus.current = e.currentTarget; setIdx(i); }}
              aria-label={`Open image: ${g.alt}`}
              className={`group zoom relative mb-5 block w-full cursor-zoom-in break-inside-avoid rounded-3xl bg-[#ddebee] ${HEIGHTS[i % HEIGHTS.length]}`}
            >
              <Image src={g.src} alt={g.alt} fill sizes="(min-width:1024px) 420px, (min-width:640px) 50vw, 100vw"
                className={`object-cover ${g.src.includes("/doctors/") ? "object-top" : ""}`} />
              <span className="absolute inset-x-3.5 bottom-3.5 flex translate-y-2 items-center justify-between rounded-[14px] bg-white/95 px-4 py-3 text-left text-sm font-semibold opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                {g.alt}
                <span className="text-xs tracking-wide text-teal uppercase">{CATS.find((c) => c.key === g.category)?.label}</span>
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {idx !== null && items[idx] && (
          <motion.div
            role="dialog" aria-modal="true" aria-label="Image viewer"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgb(10_32_36/0.92)] p-4 md:p-10"
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            <button ref={closeRef} type="button" onClick={close} aria-label="Close"
              className="absolute top-5 right-5 flex size-12 items-center justify-center rounded-full bg-white text-teal-dark"><X className="size-5" /></button>
            <button type="button" onClick={() => setIdx((idx - 1 + n) % n)} aria-label="Previous image"
              className="absolute top-1/2 left-3 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-teal-dark hover:bg-white md:left-6"><ChevronLeft /></button>
            <button type="button" onClick={() => setIdx((idx + 1) % n)} aria-label="Next image"
              className="absolute top-1/2 right-3 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-teal-dark hover:bg-white md:right-6"><ChevronRight /></button>
            <motion.figure key={items[idx].src} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
              className="flex w-full max-w-[1040px] flex-col items-center gap-4">
              <div className="relative h-[70vh] w-full">
                <Image src={items[idx].src} alt={items[idx].alt} fill sizes="100vw" className="rounded-2xl object-contain" />
              </div>
              <figcaption className="text-[15px] text-white">{items[idx].alt} <span className="ml-2 opacity-60">{idx + 1} / {n}</span></figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
