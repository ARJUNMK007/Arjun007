"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff, Loader2 } from "lucide-react";

export function SetupForm({ email }: { email: string }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [out, setOut] = useState<{ hash: string; authSecret: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pw.length < 10) return setError("Use at least 10 characters.");
    if (pw !== pw2) return setError("The two passwords don’t match.");
    setBusy(true);
    const res = await fetch("/api/admin/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) }).catch(() => null);
    setBusy(false);
    if (!res) return setError("Couldn’t reach the server. Try again.");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setError(json.error ?? "Something went wrong.");
    setOut(json);
    setPw(""); setPw2("");
  };

  if (out) {
    return (
      <div className="flex flex-col gap-5">
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>In Vercel, open <strong>ibn-sina-pro-care › Settings › Environment Variables</strong>.</li>
          <li>Add the two variables below for <strong>Production</strong> and <strong>Preview</strong>, and tick <strong>Sensitive</strong>.</li>
          <li>Go to <strong>Deployments</strong>, open <strong>⋯</strong> on the latest one and click <strong>Redeploy</strong>.</li>
          <li>Sign in at <strong>/admin</strong> with <strong>{email}</strong> and the password you just chose.</li>
        </ol>
        <CopyField label="ADMIN_PASSWORD_HASH" value={out.hash} />
        <CopyField label="AUTH_SECRET" value={out.authSecret} />
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">Copy both now – they aren’t stored anywhere and won’t be shown again. Keep your password somewhere safe.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <div>
        <label htmlFor="pw" className="a-label">New admin password</label>
        <div className="relative">
          <input id="pw" type={show ? "text" : "password"} autoComplete="new-password" className="a-input h-11 pr-11" value={pw} onChange={(e) => setPw(e.target.value)} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100">{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
        </div>
        <p className="mt-1 text-xs text-slate-500">At least 10 characters. A short phrase works well.</p>
      </div>
      <div>
        <label htmlFor="pw2" className="a-label">Confirm password</label>
        <input id="pw2" type={show ? "text" : "password"} autoComplete="new-password" className="a-input h-11" value={pw2} onChange={(e) => setPw2(e.target.value)} />
      </div>
      <button type="submit" disabled={busy} className="a-btn-primary mt-1 h-11">{busy ? <Loader2 className="size-4 animate-spin" /> : null}Create Vercel values</button>
    </form>
  );
}

function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="a-label">{label}</div>
      <div className="flex gap-2">
        <input readOnly value={value} aria-label={label} className="a-input font-mono text-xs" onFocus={(e) => e.target.select()} />
        <button type="button" className="a-btn-ghost shrink-0" onClick={async () => { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
          {copied ? <Check className="size-4 text-green-600" /> : <Copy className="size-4" />}{copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
