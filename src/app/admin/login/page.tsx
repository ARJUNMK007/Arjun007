import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default function LoginPage() {
  const devHint = process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD_HASH;
  return (
    <main className="grid min-h-screen bg-[#f6f8fa] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-teal-deep lg:block">
        <Image src="/images/corridor.jpg" alt="" fill priority sizes="50vw" className="object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-teal-deep via-teal-deep/60 to-transparent" />
        <div className="absolute inset-x-12 bottom-12 text-white">
          <Image src="/images/logo-mark-white.png" alt="" width={100} height={60} className="mb-8 h-14 w-auto" />
          <h2 className="text-3xl leading-tight font-bold">Ibn Sina Pro Care<br />Clinic administration</h2>
          <p className="mt-3 max-w-[420px] text-[#c7dfe2]">Manage appointments, doctors, website content and WhatsApp notifications.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-[400px]">
          <Image src="/images/logo-mark.png" alt="Ibn Sina Pro Care Clinic" width={80} height={48} className="mb-8 h-12 w-auto lg:hidden" />
          <h1 className="text-[28px] font-bold tracking-tight">Sign in</h1>
          <p className="mt-1.5 mb-8 text-sm text-ink-2">Authorised clinic staff only.</p>
          <Suspense><LoginForm /></Suspense>
          {!process.env.ADMIN_PASSWORD_HASH && process.env.NODE_ENV === "production" && <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">The admin password hasn’t been set yet. <a href="/admin/setup" className="font-semibold underline">Set it up now</a>.</p>}
          {devHint && <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">Development mode: sign in with <strong>admin@example.com</strong> / <strong>admin123</strong>. Set ADMIN_EMAIL and ADMIN_PASSWORD_HASH before deploying.</p>}
        </div>
      </div>
    </main>
  );
}
