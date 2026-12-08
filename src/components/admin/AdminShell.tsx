"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity, Bell, Building2, CalendarDays, ChevronDown, Clock, FileText, Globe, Image as ImageIcon, LayoutDashboard, LogOut, Menu,
  MessageCircle, Package, PanelLeftClose, PanelLeftOpen, Search, Settings, Stethoscope, Users, X,
} from "lucide-react";
import clsx from "clsx";
import { ToastProvider } from "./ui";

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; match?: (p: string, tab: string | null) => boolean };
const GROUPS: { label: string; items: Item[] }[] = [
  { label: "Overview", items: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, match: (p) => p === "/admin" },
    { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  ] },
  { label: "Clinic", items: [
    { href: "/admin/doctors", label: "Doctors", icon: Stethoscope },
    { href: "/admin/departments", label: "Departments", icon: Building2 },
    { href: "/admin/content?tab=services", label: "Medical Services", icon: Activity, match: (p, t) => p === "/admin/content" && t === "services" },
    { href: "/admin/content?tab=packages", label: "Health Packages", icon: Package, match: (p, t) => p === "/admin/content" && t === "packages" },
  ] },
  { label: "Content", items: [
    { href: "/admin/content?tab=gallery", label: "Gallery", icon: ImageIcon, match: (p, t) => p === "/admin/content" && t === "gallery" },
    { href: "/admin/content?tab=blog", label: "Blog Articles", icon: FileText, match: (p, t) => p === "/admin/content" && t === "blog" },
    { href: "/admin/content", label: "Website Content", icon: Globe, match: (p, t) => p === "/admin/content" && (!t || t === "home" || t === "contact") },
  ] },
  { label: "Configuration", items: [
    { href: "/admin/whatsapp", label: "WhatsApp Settings", icon: MessageCircle },
    { href: "/admin/appointment-settings", label: "Appointment Settings", icon: Clock },
    { href: "/admin/users", label: "Admin Users", icon: Users },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ] },
];

export function AdminShell({ children, user, pending, recent }: {
  children: React.ReactNode; user: string; pending: number;
  recent: { id: string; reference: string; patientName: string; department: string; createdAt: string }[];
}) {
  const pathname = usePathname();
  const tab = useSearchParams().get("tab");
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState<"none" | "notes" | "profile">("none");
  const [q, setQ] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { try { setCollapsed(localStorage.getItem("ispc-sb") === "1"); } catch {} }, []);
  useEffect(() => { setMobile(false); setMenu("none"); }, [pathname, tab]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === "Escape") setMenu("none");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggle = () => { const v = !collapsed; setCollapsed(v); try { localStorage.setItem("ispc-sb", v ? "1" : "0"); } catch {} };
  const active = (it: Item) => (it.match ? it.match(pathname, tab) : pathname.startsWith(it.href));
  const logout = async () => { await fetch("/api/admin/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); };
  const showLabels = !collapsed || mobile;

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pt-2 pb-3">
      {GROUPS.map((g) => (
        <div key={g.label}>
          {showLabels ? <div className="px-2.5 pt-4 pb-1.5 text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap text-slate-400 uppercase">{g.label}</div> : <div className="mx-1.5 my-2.5 h-px bg-[#eef2f6]" />}
          {g.items.map((it) => {
            const on = active(it);
            const I = it.icon;
            return (
              <Link key={it.label} href={it.href} title={it.label} aria-current={on ? "page" : undefined}
                className={clsx("flex h-[38px] items-center gap-3 rounded-[9px] px-2.5 text-sm whitespace-nowrap transition",
                  on ? "bg-teal-tint font-semibold text-teal-dark" : "font-medium text-slate-600 hover:bg-slate-100 hover:text-ink")}>
                <I className={clsx("size-[18px] shrink-0", on && "text-teal")} />
                {showLabels && <span>{it.label}</span>}
                {showLabels && it.label === "Appointments" && pending > 0 && <span className="ml-auto min-w-[22px] rounded-full bg-teal px-1.5 text-center text-[11px] leading-5 font-semibold text-white">{pending}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-[#f6f8fa] text-ink">
        {/* desktop sidebar */}
        <aside className={clsx("sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#e6ebf0] bg-white transition-[width] duration-200 lg:flex", collapsed ? "w-[76px]" : "w-[264px]")}>
          <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-[#eef2f6] px-[18px]">
            <Image src="/images/logo-mark.png" alt="ISPC" width={60} height={36} className="h-9 w-auto" />
            {!collapsed && <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-ink-2">Admin</span>}
          </div>
          {nav}
          <div className="border-t border-[#eef2f6] p-3">
            <button type="button" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-[38px] w-full items-center gap-3 rounded-[9px] px-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
              {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <><PanelLeftClose className="size-[18px]" />Collapse</>}
            </button>
          </div>
        </aside>

        {/* mobile sidebar */}
        {mobile && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobile(false)} />
            <aside className="absolute inset-y-0 left-0 flex w-[280px] flex-col bg-white">
              <div className="flex h-[72px] items-center justify-between border-b border-[#eef2f6] px-[18px]">
                <Image src="/images/logo-mark.png" alt="ISPC" width={60} height={36} className="h-9 w-auto" />
                <button type="button" onClick={() => setMobile(false)} aria-label="Close menu" className="flex size-9 items-center justify-center rounded-lg hover:bg-slate-100"><X className="size-5" /></button>
              </div>
              {nav}
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between gap-4 border-b border-[#e6ebf0] bg-white/95 px-4 backdrop-blur md:px-6">
            <div className="flex flex-1 items-center gap-3">
              <button type="button" onClick={() => setMobile(true)} aria-label="Open menu" className="flex size-10 items-center justify-center rounded-lg border border-line lg:hidden"><Menu className="size-5" /></button>
              <form role="search" className="relative w-full max-w-[420px]" onSubmit={(e) => { e.preventDefault(); router.push(`/admin/appointments?q=${encodeURIComponent(q)}`); }}>
                <label htmlFor="admin-search" className="sr-only">Search appointments</label>
                <Search className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400" aria-hidden="true" />
                <input ref={searchRef} id="admin-search" type="search" value={q} onChange={(e) => setQ(e.target.value)}
                  placeholder="Search patients, references…" className="a-input bg-slate-50 pl-9" />
                <kbd className="pointer-events-none absolute top-2.5 right-2.5 hidden rounded border border-line bg-white px-1.5 py-0.5 text-[11px] text-slate-400 sm:block">⌘K</kbd>
              </form>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/" target="_blank" className="a-btn-ghost hidden h-9 sm:inline-flex">View website</Link>
              <div className="relative">
                <button type="button" onClick={() => setMenu(menu === "notes" ? "none" : "notes")} aria-expanded={menu === "notes"}
                  aria-label={`Notifications${pending ? `, ${pending} pending requests` : ""}`} className="relative flex size-[38px] items-center justify-center rounded-[9px] text-slate-500 hover:bg-slate-100">
                  <Bell className="size-[19px]" />
                  {pending > 0 && <span className="absolute top-1.5 right-[7px] size-2 rounded-full border-2 border-white bg-red-600" />}
                </button>
                {menu === "notes" && (
                  <div className="absolute right-0 z-50 mt-2 w-[340px] overflow-hidden rounded-[14px] border border-[#e6ebf0] bg-white shadow-[0_24px_48px_-12px_rgb(15_23_42/0.25)]">
                    <div className="border-b border-[#eef2f6] px-4 py-3.5 text-sm font-bold">Pending requests</div>
                    {recent.length === 0 ? <p className="px-4 py-6 text-center text-sm text-ink-2">You’re all caught up.</p> : recent.map((r) => (
                      <Link key={r.id} href={`/admin/appointments?open=${r.id}`} className="flex flex-col gap-0.5 border-b border-slate-100 px-4 py-3 text-[13px] hover:bg-slate-50">
                        <span><strong>{r.patientName}</strong> · {r.department}</span>
                        <span className="text-slate-400">{r.reference} · {new Date(r.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                      </Link>
                    ))}
                    <Link href="/admin/appointments?status=PENDING" className="block p-3 text-center text-[13px] font-semibold text-teal">View all pending</Link>
                  </div>
                )}
              </div>
              <div className="relative">
                <button type="button" onClick={() => setMenu(menu === "profile" ? "none" : "profile")} aria-expanded={menu === "profile"} aria-label="Account menu"
                  className="flex h-[42px] items-center gap-2.5 rounded-xl px-1.5 hover:bg-slate-50">
                  <span className="flex size-[34px] items-center justify-center rounded-full bg-teal text-[13px] font-bold text-white">{user.slice(0, 2).toUpperCase()}</span>
                  <span className="hidden text-left leading-tight md:block"><span className="block text-[13px] font-semibold">Administrator</span><span className="block max-w-[160px] truncate text-xs text-ink-2">{user}</span></span>
                  <ChevronDown className="size-4 text-ink-2" aria-hidden="true" />
                </button>
                {menu === "profile" && (
                  <div className="absolute right-0 z-50 mt-2 w-[220px] rounded-[14px] border border-[#e6ebf0] bg-white p-1.5 shadow-[0_24px_48px_-12px_rgb(15_23_42/0.25)]">
                    <Link href="/admin/settings" className="flex h-[38px] items-center gap-2.5 rounded-lg px-3 text-sm hover:bg-slate-100"><Settings className="size-4" />Settings</Link>
                    <div className="my-1.5 h-px bg-[#eef2f6]" />
                    <button type="button" onClick={logout} className="flex h-[38px] w-full items-center gap-2.5 rounded-lg px-3 text-sm text-red-700 hover:bg-red-50"><LogOut className="size-4" />Sign out</button>
                  </div>
                )}
              </div>
            </div>
          </header>
          <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 pt-7 pb-12 md:px-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
