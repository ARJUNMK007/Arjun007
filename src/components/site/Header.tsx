"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Menu, X } from "lucide-react";
import clsx from "clsx";
import { nav } from "@/lib/clinic";

export function Header() {
  const pathname = usePathname() || "/";
  const ar = pathname === "/ar" || pathname.startsWith("/ar/");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" || pathname === "/ar" : pathname.startsWith(href));
  const items = nav.map((n) => ({ ...n, href: ar && n.href === "/" ? "/ar" : n.href, text: ar ? n.ar : n.label }));

  return (
    <header
      dir={ar ? "rtl" : "ltr"}
      className={clsx(
        "sticky top-0 z-50 transition-[background,box-shadow,border-color] duration-300",
        scrolled || open
          ? "border-b border-line bg-white/90 shadow-[0_10px_30px_-24px_rgb(23_43_58/0.4)] backdrop-blur-xl"
          : "border-b border-transparent bg-white/70 backdrop-blur-md",
      )}
    >
      <div className="container-x flex h-[84px] items-center justify-between gap-6">
        <Link href={ar ? "/ar" : "/"} aria-label="Ibn Sina Pro Care Clinic – home" className="shrink-0">
          <Image src="/images/logo-mark.png" alt="ISPC" width={86} height={52} priority className="h-12 w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 xl:flex">
          {items.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={clsx(
                "relative py-2.5 text-[15px] font-medium whitespace-nowrap transition-colors hover:text-teal",
                "after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:origin-center after:scale-x-0 after:rounded after:bg-teal after:transition-transform hover:after:scale-x-100",
                isActive(n.href) ? "font-semibold text-teal-dark after:scale-x-100" : "text-ink",
              )}
            >
              {n.text}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div role="group" aria-label="Language" className="flex items-center rounded-full border border-line bg-white p-1">
            <Link href="/" aria-label="English" aria-current={!ar ? "true" : undefined}
              className={clsx("rounded-full px-3 py-1.5 text-[13px] font-semibold transition", !ar ? "bg-teal text-white" : "text-ink-2 hover:text-ink")}>EN</Link>
            <Link href="/ar" aria-label="العربية" lang="ar" aria-current={ar ? "true" : undefined}
              className={clsx("rounded-full px-3 py-1.5 font-[family-name:var(--font-arabic)] text-[13px] font-semibold transition", ar ? "bg-teal text-white" : "text-ink-2 hover:text-ink")}>ع</Link>
          </div>
          <Link href="/book" className="btn-primary hidden h-12 px-5 text-[15px] md:inline-flex">
            <CalendarDays className="size-[18px]" aria-hidden="true" />
            {ar ? "احجز موعدك" : "Book Appointment"}
          </Link>
          <button
            type="button" onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu"
            className="flex size-12 items-center justify-center rounded-2xl border border-line bg-white text-teal-dark xl:hidden"
          >
            {open ? <X className="size-[22px]" /> : <Menu className="size-[22px]" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            className="overflow-hidden border-t border-line bg-white xl:hidden"
          >
            <nav aria-label="Mobile" className="container-x flex max-h-[calc(100dvh-84px)] flex-col gap-1 overflow-y-auto py-4">
              {items.map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, x: ar ? 12 : -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined}
                    className={clsx("block rounded-xl px-3 py-3.5 text-[17px] font-medium hover:bg-surface-2", isActive(n.href) && "bg-surface-2 text-teal-dark")}>
                    {n.text}
                  </Link>
                </motion.div>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-4 text-[15px]">
                {[["/facilities", "Facilities"], ["/gallery", "Gallery"], ["/blog", "Health Articles"], ["/book", "Book online"]].map(([h, l]) => (
                  <Link key={h} href={h} className="rounded-xl px-3 py-2.5 text-ink-2 hover:bg-surface-2 hover:text-ink">{l}</Link>
                ))}
              </div>
              <Link href="/book" className="btn-primary mt-3 w-full">{ar ? "احجز موعدك" : "Book an Appointment"}</Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
