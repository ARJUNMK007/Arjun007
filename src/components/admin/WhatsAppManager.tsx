"use client";

import Image from "next/image";
import { useState } from "react";
import { Bell, Check, Database, Eye, Lock, Send } from "lucide-react";
import clsx from "clsx";
import type { WhatsAppSettings, WhatsAppTemplateKey } from "@/lib/types";
import { WhatsAppIcon } from "@/components/icons";
import { Switch, api, useToast } from "./ui";

type Conn = { configured: boolean; phoneNumberId: string | null; businessAccountId: string | null; apiVersion: string };

const SAMPLE: Record<string, string> = { patient_name: "Sara", reference: "ISPC-261208-4821", doctor_name: "Dr. Mervat Abdulsalam", date: "Sun 13 Dec", time: "09:30", department: "Obstetrics & Gynecology", status: "cancelled", reason: "" };
const LABELS: Record<WhatsAppTemplateKey, string> = {
  appointment_received: "Request received", appointment_confirmed: "Appointment confirmed", admin_new_request: "Admin: new request",
  appointment_rescheduled: "Rescheduled", appointment_cancelled: "Cancelled / rejected", appointment_reminder: "Reminder (24 h)",
};
const NOTIFY: [keyof WhatsAppSettings["notify"], string, string][] = [
  ["adminOnNewRequest", "Alert admins on new requests", "Sends “Admin: new request” to the clinic number"],
  ["patientOnReceived", "Acknowledge new requests", "Sends “Request received” to the patient"],
  ["patientOnApproved", "Confirm to patient on approval", "Sends “Appointment confirmed”"],
  ["patientOnChange", "Notify on reschedule / cancel", "Keeps patients informed of changes"],
  ["reminder24h", "24-hour reminder", "Requires a scheduled job (cron) – see README"],
];
const FLOW = [
  { t: "Patient submits", d: "Booking form on website", I: Send },
  { t: "Appointment saved", d: "Status: PENDING", I: Database },
  { t: "Admin notified", d: "Dashboard + WhatsApp alert", I: Bell },
  { t: "Admin reviews", d: "Checks availability", I: Eye },
  { t: "Admin approves", d: "Status: APPROVED", I: Check },
  { t: "Patient confirmed", d: "WhatsApp via Cloud API", I: WhatsAppIcon },
];

export function WhatsAppManager({ initial, connection }: { initial: WhatsAppSettings; connection: Conn }) {
  const toast = useToast();
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tpl, setTpl] = useState<WhatsAppTemplateKey>("appointment_confirmed");
  const [busy, setBusy] = useState<"save" | "test" | null>(null);
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);
  const t = s.templates[tpl];
  const preview = t.body.replace(/\{\{(\w+)\}\}/g, (_, k) => SAMPLE[k] ?? `{{${k}}}`);

  const save = async () => {
    setBusy("save");
    try { const r = await api<{ settings: WhatsAppSettings }>("/api/admin/whatsapp", { method: "PUT", body: JSON.stringify(s) }); setSaved(r.settings); setS(r.settings); toast("WhatsApp settings saved"); }
    catch (e) { toast((e as Error).message, "error"); } finally { setBusy(null); }
  };
  const test = async () => {
    setBusy("test");
    try { await api("/api/admin/whatsapp/test", { method: "POST" }); toast("Test message sent to the admin number"); }
    catch (e) { toast((e as Error).message, "error"); } finally { setBusy(null); }
  };
  const setTplField = (patch: Partial<typeof t>) => setS({ ...s, templates: { ...s.templates, [tpl]: { ...t, ...patch } } });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[26px] font-bold tracking-tight">WhatsApp settings</h1><p className="mt-1 text-sm text-ink-2">Appointment notifications through the official Meta WhatsApp Cloud API.</p></div>
        <div className="flex gap-2">
          <button type="button" className="a-btn-ghost" onClick={test} disabled={!connection.configured || busy !== null} title={connection.configured ? "" : "Configure the API first"}>{busy === "test" ? "Sending…" : "Send test message"}</button>
          <button type="button" className="a-btn-primary" onClick={save} disabled={!dirty || busy !== null}>{busy === "save" ? "Saving…" : "Save changes"}</button>
        </div>
      </div>

      <section className="panel" aria-labelledby="fl-h">
        <div className="panel-h"><h2 id="fl-h" className="panel-t">Appointment notification workflow</h2></div>
        <ol className="grid grid-cols-2 gap-y-6 px-5 py-6 md:grid-cols-3 xl:grid-cols-6">
          {FLOW.map((f, i) => (
            <li key={f.t} className="relative flex flex-col items-center gap-2.5 px-1.5 text-center">
              {i < FLOW.length - 1 && <span aria-hidden="true" className="absolute top-[22px] right-[calc(-50%+26px)] left-[calc(50%+26px)] hidden h-0.5 bg-[#cfe3e7] xl:block" />}
              <span className={clsx("relative z-10 flex size-11 items-center justify-center rounded-full border-4 border-white shadow-[0_0_0_1px_#cfe3e7]", i === 5 ? "bg-green-100 text-green-800" : "bg-teal-tint text-teal")}><f.I className="size-[18px]" /></span>
              <span className="text-[13px] font-bold">{f.t}</span><span className="text-xs leading-snug text-ink-2">{f.d}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <section className="panel" aria-labelledby="cn-h">
          <div className="panel-h"><h2 id="cn-h" className="panel-t">API connection</h2><span className={clsx("badge", connection.configured ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600")}>{connection.configured ? "Configured" : "Not connected"}</span></div>
          <div className="flex flex-col gap-4 p-5">
            <div><label htmlFor="wn" className="a-label">WhatsApp Business number</label><input id="wn" inputMode="numeric" className="a-input" value={s.businessNumber} onChange={(e) => setS({ ...s, businessNumber: e.target.value.replace(/\D/g, "") })} /><p className="mt-1 text-xs text-ink-2">International format without + (e.g. 9665…). Must be registered in Meta Business Manager.</p></div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[["Phone number ID", connection.phoneNumberId], ["Business account ID", connection.businessAccountId], ["Graph API", connection.apiVersion]].map(([k, v]) => (
                <div key={k}><span className="a-label">{k}</span><div className="a-input flex items-center bg-slate-50 text-slate-500">{v ?? "Not configured"}</div></div>
              ))}
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-[#eef2f6] bg-slate-50 p-3.5 text-[13px] leading-relaxed text-slate-600">
              <Lock className="mt-0.5 size-[18px] shrink-0 text-teal" aria-hidden="true" />
              <span>The access token and app secret live only in server environment variables (<code className="text-[12px]">WHATSAPP_ACCESS_TOKEN</code>, <code className="text-[12px]">WHATSAPP_PHONE_NUMBER_ID</code>) and are used from server routes. They are never shown here or sent to the browser.</span>
            </div>
          </div>
        </section>
        <section className="panel" aria-labelledby="np-h">
          <div className="panel-h"><h2 id="np-h" className="panel-t">Notification preferences</h2></div>
          {NOTIFY.map(([k, l, d]) => (
            <div key={k} className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-3.5 last:border-0">
              <div><div className="text-sm font-semibold">{l}</div><div className="mt-0.5 text-xs text-ink-2">{d}</div></div>
              <Switch checked={s.notify[k]} label={l} onChange={(v) => setS({ ...s, notify: { ...s.notify, [k]: v } })} />
            </div>
          ))}
        </section>
      </div>

      <section className="panel" aria-labelledby="tp-h">
        <div className="panel-h"><h2 id="tp-h" className="panel-t">Message templates</h2><span className="text-xs text-ink-2">Names must match templates approved in Meta Business Manager</span></div>
        <div className="grid gap-5 p-5 lg:grid-cols-[260px_minmax(0,1fr)_320px]">
          <div role="tablist" aria-label="Templates" className="flex flex-col gap-2">
            {(Object.keys(LABELS) as WhatsAppTemplateKey[]).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={tpl === k} onClick={() => setTpl(k)}
                className={clsx("flex flex-col items-start gap-1 rounded-xl border bg-white px-3.5 py-3 text-left transition", tpl === k ? "border-teal bg-[#fafdfd] shadow-[inset_0_0_0_1px_var(--color-teal)]" : "border-[#eef2f6] hover:border-teal-light")}>
                <span className="text-sm font-semibold">{LABELS[k]}</span><code className="text-[11px] text-ink-2">{s.templates[k].name}</code>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-2.5">
              <div><label htmlFor="tn" className="a-label">Template name</label><input id="tn" className="a-input font-mono text-[13px]" value={t.name} onChange={(e) => setTplField({ name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") })} /></div>
              <div><label htmlFor="tl" className="a-label">Language</label><select id="tl" className="a-input" value={t.language} onChange={(e) => setTplField({ language: e.target.value as "en" | "ar" })}><option value="en">English</option><option value="ar">Arabic</option></select></div>
            </div>
            <div><label htmlFor="tb" className="a-label">Message body (preview text)</label><textarea id="tb" rows={8} maxLength={1024} className="a-input" value={t.body} onChange={(e) => setTplField({ body: e.target.value })} /></div>
            <div><span className="a-label">Insert variable</span>
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(SAMPLE).map((k) => <button key={k} type="button" onClick={() => setTplField({ body: `${t.body} {{${k}}}` })} className="h-7 rounded-[7px] border border-dashed border-teal-light bg-surface-2 px-2.5 font-mono text-xs text-teal-dark">{`{{${k}}}`}</button>)}
              </div>
            </div>
          </div>
          <div className="flex min-h-[320px] flex-col gap-2.5 rounded-[18px] bg-[#e7ded4] p-5" aria-label="Message preview">
            <div className="flex items-center gap-2.5 border-b border-black/5 pb-3">
              <Image src="/images/logo-mark.png" alt="" width={36} height={36} className="size-9 rounded-full bg-white object-contain p-1" />
              <div><div className="text-sm font-semibold">Ibn Sina Pro Care Clinic</div><div className="text-[11px] text-[#5b6b63]">Business account · preview</div></div>
            </div>
            <div dir={t.language === "ar" ? "rtl" : "ltr"} className="max-w-[92%] self-start rounded-[0_12px_12px_12px] bg-white px-3 pt-2.5 pb-1.5 text-sm leading-normal whitespace-pre-wrap text-[#111b21] shadow-sm">
              {preview}<div className="mt-1 text-right text-[11px] text-[#667781]">10:42</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
