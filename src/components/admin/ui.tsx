"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, AlertCircle, X } from "lucide-react";
import clsx from "clsx";
import type { AppointmentStatus } from "@/lib/types";

/* ───────── Toasts ───────── */
type Toast = { id: number; text: string; tone: "success" | "error" };
const ToastCtx = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="fixed right-6 bottom-6 z-[90] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}
              role="status" className="flex max-w-[420px] items-center gap-3 rounded-xl bg-slate-900 px-[18px] py-3.5 text-sm text-white shadow-[0_20px_40px_-10px_rgb(15_23_42/0.4)]">
              {t.tone === "success" ? <CircleCheck className="size-5 shrink-0 text-green-400" aria-hidden="true" /> : <AlertCircle className="size-5 shrink-0 text-red-400" aria-hidden="true" />}
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ───────── Status badge ───────── */
const STATUS_STYLE: Record<AppointmentStatus, string> = {
  PENDING: "bg-amber-100 text-amber-900",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  RESCHEDULED: "bg-indigo-100 text-indigo-800",
  CANCELLED: "bg-slate-100 text-slate-600",
};
export const statusLabel = (s: AppointmentStatus) => s.charAt(0) + s.slice(1).toLowerCase();
export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={clsx("badge", STATUS_STYLE[status])}>{statusLabel(status)}</span>;
}

/* ───────── Modal & drawer ───────── */
function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const el = ref.current;
    el?.querySelector<HTMLElement>("input,textarea,select,button:not([data-close])")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && el) {
        const f = el.querySelectorAll<HTMLElement>("button:not([disabled]),input,select,textarea,a[href]");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); prev?.focus(); };
  }, [open, onClose]);
  return ref;
}

export function Modal({ open, onClose, title, children, footer, wide, role = "dialog" }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean; role?: "dialog" | "alertdialog";
}) {
  const ref = useDialog(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/45 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div ref={ref} role={role} aria-modal="true" aria-labelledby="modal-title"
            initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }}
            className={clsx("w-full overflow-hidden rounded-[18px] bg-white shadow-[0_40px_80px_-20px_rgb(15_23_42/0.4)]", wide ? "max-w-[620px]" : "max-w-[460px]")}>
            <div className="flex items-center justify-between border-b border-[#eef2f6] px-6 py-[18px]">
              <h2 id="modal-title" className="text-lg font-bold">{title}</h2>
              <button type="button" data-close onClick={onClose} aria-label="Close" className="flex size-[34px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"><X className="size-[18px]" /></button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-6">{children}</div>
            {footer && <div className="flex justify-end gap-2 border-t border-[#eef2f6] bg-[#fafbfc] px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({ open, onClose, title, subtitle, children, footer }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode;
}) {
  const ref = useDialog(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-slate-900/40" onClick={onClose} />
          <motion.aside ref={ref} role="dialog" aria-modal="true" aria-labelledby="drawer-title"
            initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.25 }}
            className="fixed inset-y-0 right-0 z-[81] flex w-full max-w-[560px] flex-col bg-white shadow-[-30px_0_60px_-20px_rgb(15_23_42/0.3)]">
            <div className="flex items-center justify-between border-b border-[#eef2f6] px-6 py-5">
              <div>{subtitle && <div className="text-xs font-semibold text-ink-2">{subtitle}</div>}<h2 id="drawer-title" className="mt-1 text-lg font-bold">{title}</h2></div>
              <button type="button" data-close onClick={onClose} aria-label="Close" className="flex size-[34px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"><X className="size-[18px]" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
            {footer && <div className="flex gap-2 border-t border-[#eef2f6] bg-[#fafbfc] px-6 py-4">{footer}</div>}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="switch" />;
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em]">{title}</h1>{sub && <p className="mt-1 text-sm text-ink-2">{sub}</p>}</div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export async function api<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) { window.location.href = `/admin/login?next=${encodeURIComponent(location.pathname)}`; throw new Error("Session expired"); }
  if (!res.ok) throw new Error((json as { error?: string }).error || `Request failed (${res.status})`);
  return json as T;
}
