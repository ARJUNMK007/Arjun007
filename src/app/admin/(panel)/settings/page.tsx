import type { Metadata } from "next";
import Link from "next/link";
import { clinic } from "@/lib/clinic";
import { isWhatsAppConfigured } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  const rows: [string, boolean, string][] = [
    ["Database (PostgreSQL)", !!process.env.DATABASE_URL, process.env.DATABASE_URL ? "Connected via Prisma" : "Using the local file store – set DATABASE_URL for production"],
    ["Admin credentials", !!process.env.ADMIN_PASSWORD_HASH, process.env.ADMIN_PASSWORD_HASH ? "Configured" : "Development login active – set ADMIN_EMAIL and ADMIN_PASSWORD_HASH"],
    ["Session secret", !!process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 32, "AUTH_SECRET (32+ characters)"],
    ["Cloudinary uploads", !!process.env.CLOUDINARY_API_SECRET, process.env.CLOUDINARY_API_SECRET ? "Configured" : "Set CLOUDINARY_CLOUD_NAME, _API_KEY and _API_SECRET"],
    ["WhatsApp Cloud API", isWhatsAppConfigured(), isWhatsAppConfigured() ? "Configured" : "Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID"],
  ];
  return (
    <>
      <div><h1 className="text-[26px] font-bold tracking-tight">Settings</h1><p className="mt-1 text-sm text-ink-2">System status and clinic details.</p></div>
      <section className="panel" aria-labelledby="sys-h">
        <div className="panel-h"><h2 id="sys-h" className="panel-t">System status</h2></div>
        {rows.map(([k, ok, d]) => (
          <div key={k} className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-3.5 last:border-0">
            <div><div className="text-sm font-semibold">{k}</div><div className="mt-0.5 text-xs text-ink-2">{d}</div></div>
            <span className={`badge ${ok ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900"}`}>{ok ? "Ready" : "Action needed"}</span>
          </div>
        ))}
      </section>
      <section className="panel" aria-labelledby="cl-h">
        <div className="panel-h"><h2 id="cl-h" className="panel-t">Clinic</h2><Link href="/admin/content?tab=contact" className="a-btn-ghost h-8 text-[13px]">Contact details</Link></div>
        <dl className="grid gap-4 p-5 sm:grid-cols-2">
          <div><dt className="a-label">Name</dt><dd className="text-sm">{clinic.name} · <span lang="ar">{clinic.nameAr}</span></dd></div>
          <div><dt className="a-label">Time zone</dt><dd className="text-sm">Asia/Riyadh (used for booking slots)</dd></div>
        </dl>
      </section>
    </>
  );
}
