"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { articles, clinic, departments, gallery, packages } from "@/lib/clinic";
import type { SiteContent } from "@/lib/types";
import { Switch, api, useToast } from "./ui";

const TABS = [
  { k: "home", l: "Homepage" }, { k: "services", l: "Medical services" }, { k: "packages", l: "Health packages" },
  { k: "gallery", l: "Gallery" }, { k: "blog", l: "Blog articles" }, { k: "contact", l: "Contact details" },
] as const;
const SECTIONS: [string, string][] = [
  ["trust", "Trust indicators"], ["about", "About the clinic"], ["departments", "Medical departments"], ["doctors", "Our doctors"], ["services", "Medical services"],
  ["facilities", "Clinic facilities"], ["packages", "Health packages"], ["values", "Why choose us"], ["gallery", "Gallery"], ["articles", "Health articles"], ["cta", "Appointment CTA"],
];

export function ContentManager({ initial }: { initial: SiteContent }) {
  const sp = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const tab = (sp.get("tab") ?? "home") as (typeof TABS)[number]["k"];
  const [c, setC] = useState(initial);
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(c) !== JSON.stringify(initial);

  useEffect(() => setC(initial), [initial]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const publish = async () => {
    setSaving(true);
    try {
      await api("/api/admin/content", { method: "PUT", body: JSON.stringify(c) });
      toast("Changes published to the website");
      router.refresh();
    } catch (e) { toast((e as Error).message, "error"); } finally { setSaving(false); }
  };

  const ar = lang === "ar";
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[26px] font-bold tracking-tight">Website content</h1><p className="mt-1 text-sm text-ink-2">Edit what visitors see on the public website.</p></div>
        <Link href="/" target="_blank" className="a-btn-ghost">Preview site</Link>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Content sections" className="panel flex gap-0.5 overflow-x-auto p-2 lg:flex-col">
          {TABS.map((t) => (
            <Link key={t.k} href={`/admin/content?tab=${t.k}`} aria-current={tab === t.k ? "page" : undefined}
              className={clsx("flex h-10 shrink-0 items-center rounded-[9px] px-3 text-sm whitespace-nowrap", tab === t.k ? "bg-teal-tint font-semibold text-teal-dark" : "font-medium text-slate-600 hover:bg-slate-100")}>{t.l}</Link>
          ))}
        </nav>

        <div className="flex flex-col gap-5">
          {tab === "home" && (
            <>
              <section className="panel" aria-labelledby="hero-h">
                <div className="panel-h"><h2 id="hero-h" className="panel-t">Hero section</h2>
                  <div role="group" aria-label="Language" className="inline-flex gap-0.5 rounded-[10px] bg-slate-100 p-[3px]">
                    {(["en", "ar"] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`h-8 rounded-lg px-3 text-[13px] font-semibold ${lang === l ? "bg-white shadow-sm" : "text-ink-2"}`}>{l === "en" ? "English" : "العربية"}</button>)}
                  </div>
                </div>
                <div className="grid gap-4 p-5">
                  <div><label htmlFor="hh" className="a-label">Main heading</label>
                    <input id="hh" dir={ar ? "rtl" : "ltr"} className="a-input" value={ar ? c.heroHeadingAr : c.heroHeading} onChange={(e) => setC({ ...c, [ar ? "heroHeadingAr" : "heroHeading"]: e.target.value })} />
                    <p className="mt-1 text-xs text-ink-2">Text after the first comma is shown in teal.</p></div>
                  <div><label htmlFor="ht" className="a-label">Supporting text</label>
                    <textarea id="ht" rows={3} dir={ar ? "rtl" : "ltr"} className="a-input" value={ar ? c.heroTextAr : c.heroText} onChange={(e) => setC({ ...c, [ar ? "heroTextAr" : "heroText"]: e.target.value })} /></div>
                </div>
              </section>
              <section className="panel" aria-labelledby="sec-h">
                <div className="panel-h"><h2 id="sec-h" className="panel-t">Homepage sections</h2><span className="text-xs text-ink-2">Show or hide</span></div>
                <div className="flex flex-col gap-2 p-5">
                  {SECTIONS.map(([k, l]) => {
                    const on = !c.hiddenSections.includes(k);
                    return (
                      <div key={k} className="flex items-center justify-between gap-3 rounded-xl border border-[#eef2f6] px-3.5 py-3">
                        <span className="text-sm font-medium">{l}</span>
                        <Switch checked={on} label={`Show ${l}`} onChange={(v) => setC({ ...c, hiddenSections: v ? c.hiddenSections.filter((x) => x !== k) : [...c.hiddenSections, k] })} />
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {tab === "services" && (
            <section className="panel" aria-labelledby="sv-h">
              <div className="panel-h"><h2 id="sv-h" className="panel-t">Medical services</h2><Link href="/admin/departments" className="a-btn-ghost h-8 text-[13px]">Edit department descriptions</Link></div>
              <div className="divide-y divide-[#eef2f6]">
                {departments.map((d) => (
                  <details key={d.slug} className="group px-5 py-3.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">{d.name}<span className="text-xs font-normal text-ink-2">{d.services.length} services</span></summary>
                    <ul className="mt-3 flex flex-col gap-2 text-[13px] text-slate-600">{d.services.map((s) => <li key={s.title}><strong className="text-ink">{s.title}</strong> — {s.description}</li>)}</ul>
                  </details>
                ))}
              </div>
              <p className="border-t border-[#eef2f6] px-5 py-3.5 text-xs text-ink-2">Service lists come from the clinic profile. Department descriptions and images can be edited in Departments.</p>
            </section>
          )}

          {tab === "packages" && (
            <section className="panel" aria-labelledby="pk-h">
              <div className="panel-h"><h2 id="pk-h" className="panel-t">Health packages</h2></div>
              {packages.some((p) => !c.packagePrices[p.slug]) && <p className="mx-5 mt-4 rounded-[10px] border border-amber-200 bg-amber-50 px-3.5 py-3 text-[13px] text-amber-900">Packages without a price show “To be confirmed by clinic” on the website.</p>}
              <div className="overflow-x-auto py-2">
                <table className="tbl">
                  <thead><tr><th scope="col">Package</th><th scope="col">Audience</th><th scope="col">Price (SAR)</th></tr></thead>
                  <tbody>
                    {packages.map((p) => (
                      <tr key={p.slug}>
                        <td className="font-semibold">{p.title}</td><td>{p.tag}</td>
                        <td><input type="number" min={1} inputMode="decimal" aria-label={`Price for ${p.title}`} placeholder="Not set" className="a-input h-[34px] w-[140px]"
                          value={c.packagePrices[p.slug] ?? ""} onChange={(e) => setC({ ...c, packagePrices: { ...c.packagePrices, [p.slug]: e.target.value ? Number(e.target.value) : null } })} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "gallery" && (
            <section className="panel" aria-labelledby="gl-h">
              <div className="panel-h"><h2 id="gl-h" className="panel-t">Gallery · {gallery.length} images</h2></div>
              <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3 lg:grid-cols-4">
                {gallery.map((g) => (
                  <figure key={g.src} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-teal-tint">
                    <Image src={g.src} alt={g.alt} fill sizes="200px" className="object-cover" />
                    <figcaption className="absolute bottom-2 left-2 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold capitalize">{g.category}</figcaption>
                  </figure>
                ))}
              </div>
              <p className="border-t border-[#eef2f6] px-5 py-3.5 text-xs text-ink-2">Images come from the clinic profile. Gallery uploads connect to Cloudinary in the next phase (the signed-upload endpoint is ready).</p>
            </section>
          )}

          {tab === "blog" && (
            <section className="panel" aria-labelledby="bl-h">
              <div className="panel-h"><h2 id="bl-h" className="panel-t">Blog articles</h2></div>
              <div className="overflow-x-auto">
                <table className="tbl">
                  <thead><tr><th scope="col">Title</th><th scope="col">Category</th><th scope="col">Medical review</th><th scope="col">Status</th></tr></thead>
                  <tbody>{articles.map((a) => (
                    <tr key={a.slug}><td className="min-w-[280px] !whitespace-normal font-semibold">{a.title}</td><td>{a.category}</td><td className="text-[13px] font-semibold text-amber-700">Pending</td><td><span className="badge bg-slate-100 text-slate-600">Draft</span></td></tr>
                  ))}</tbody>
                </table>
              </div>
              <p className="border-t border-[#eef2f6] px-5 py-3.5 text-xs text-ink-2">These are draft topics only. Articles should be written and medically reviewed by the clinic before publishing.</p>
            </section>
          )}

          {tab === "contact" && (
            <section className="panel" aria-labelledby="ct-h">
              <div className="panel-h"><h2 id="ct-h" className="panel-t">Contact details</h2></div>
              <dl className="grid gap-4 p-5 sm:grid-cols-2">
                {[["Phone", clinic.phoneDisplay], ["WhatsApp", `+${clinic.whatsappIntl}`], ["Address (English)", clinic.address], ["Address (Arabic)", clinic.addressAr], ["National short address", clinic.shortAddress], ...clinic.social.map((s) => [s.label, s.handle])].map(([k, v]) => (
                  <div key={k}><dt className="a-label">{k}</dt><dd className="a-input flex items-center bg-slate-50 text-slate-700">{v}</dd></div>
                ))}
              </dl>
              <p className="border-t border-[#eef2f6] px-5 py-3.5 text-xs text-ink-2">From the clinic profile (src/lib/clinic.ts). The WhatsApp number is assumed to match the phone line – please confirm.</p>
            </section>
          )}
        </div>
      </div>

      {dirty && (
        <div role="region" aria-label="Unsaved changes" className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-4 rounded-[14px] bg-slate-900 py-2.5 pr-2.5 pl-5 text-sm text-white shadow-[0_20px_40px_-10px_rgb(15_23_42/0.4)]">
          You have unsaved changes
          <button type="button" className="a-btn h-9 text-slate-300 hover:text-white" onClick={() => setC(initial)}>Discard</button>
          <button type="button" className="a-btn-primary h-9" onClick={publish} disabled={saving}>{saving ? "Publishing…" : "Publish changes"}</button>
        </div>
      )}
    </>
  );
}
