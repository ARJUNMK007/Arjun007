import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SetupForm } from "./SetupForm";

export const metadata: Metadata = { title: "Set up admin password" };
export const dynamic = "force-dynamic";

export default function SetupPage() {
  const configured = !!process.env.ADMIN_PASSWORD_HASH;
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f8fa] p-6">
      <div className="w-full max-w-[560px] rounded-2xl border border-[#e6ebf0] bg-white p-8 shadow-sm">
        <Image src="/images/logo-mark.png" alt="Ibn Sina Pro Care Clinic" width={80} height={48} className="mb-6 h-12 w-auto" />
        <h1 className="text-2xl font-bold tracking-tight">Set up the admin password</h1>
        {configured ? (
          <div className="mt-4 flex flex-col gap-4 text-sm text-slate-600">
            <p>The admin password is already configured, so this page is switched off.</p>
            <Link href="/admin/login" className="a-btn-primary self-start">Go to sign in</Link>
          </div>
        ) : (
          <>
            <p className="mt-2 mb-6 text-sm leading-relaxed text-slate-600">
              Choose a password. This page turns it into two values for your Vercel settings. Nothing is saved here, and the page switches itself off once the password is set.
            </p>
            <SetupForm email={process.env.ADMIN_EMAIL ?? "the ADMIN_EMAIL set in Vercel"} />
          </>
        )}
      </div>
    </main>
  );
}
