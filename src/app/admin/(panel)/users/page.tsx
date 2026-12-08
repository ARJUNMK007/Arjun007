import type { Metadata } from "next";
import { Shield, Users } from "lucide-react";
import { getSession } from "@/lib/auth-server";

export const metadata: Metadata = { title: "Admin users" };

export default async function UsersPage() {
  const session = await getSession();
  return (
    <>
      <div><h1 className="text-[26px] font-bold tracking-tight">Admin users</h1><p className="mt-1 text-sm text-ink-2">People who can sign in to this dashboard.</p></div>
      <section className="panel" aria-label="Admin users">
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th scope="col">User</th><th scope="col">Role</th><th scope="col">Sign-in</th></tr></thead>
            <tbody><tr><td><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-full bg-teal text-xs font-bold text-white">{session?.sub.slice(0, 2).toUpperCase()}</span><span className="font-semibold">{session?.sub}</span></div></td><td><span className="badge bg-teal-tint text-teal-dark">Administrator</span></td><td className="text-ink-2">Email &amp; password</td></tr></tbody>
          </table>
        </div>
      </section>
      <section className="panel flex items-start gap-4 p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-tint text-teal"><Users className="size-5" /></span>
        <div className="text-sm leading-relaxed text-slate-600">
          <p className="font-semibold text-ink">Single administrator for now</p>
          <p className="mt-1">The administrator is configured with <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD_HASH</code> on the server. The database schema already includes an <code>AdminUser</code> table, so inviting more staff with their own roles is the next step once PostgreSQL is connected.</p>
        </div>
      </section>
      <section className="panel flex items-start gap-4 p-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-tint text-teal"><Shield className="size-5" /></span>
        <div className="text-sm leading-relaxed text-slate-600">
          <p className="font-semibold text-ink">Security</p>
          <p className="mt-1">Passwords are stored as scrypt hashes, sessions are signed HTTP-only cookies that expire after 8 hours, and sign-in attempts are rate-limited.</p>
        </div>
      </section>
    </>
  );
}
