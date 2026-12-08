"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import type { Department } from "@/lib/clinic";
import { Modal, Switch, api, useToast } from "./ui";
import { ImageUpload } from "./ImageUpload";

type Row = Department & { published: boolean; doctorCount: number };

export function DepartmentsManager({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [confirm, setConfirm] = useState<Row | null>(null);
  const [edit, setEdit] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);

  const put = async (slug: string, body: object) => api(`/api/admin/departments/${slug}`, { method: "PUT", body: JSON.stringify(body) });

  const setPublished = async (d: Row, value: boolean) => {
    try {
      await put(d.slug, { published: value });
      setRows((rs) => rs.map((r) => (r.slug === d.slug ? { ...r, published: value } : r)));
      toast(`${d.name} ${value ? "published" : "unpublished"}`);
      router.refresh();
    } catch (e) { toast((e as Error).message, "error"); }
    setConfirm(null);
  };

  const save = async () => {
    if (!edit) return;
    setSaving(true);
    try {
      await put(edit.slug, { tagline: edit.tagline, intro: edit.intro, ...(edit.image.startsWith("http") ? { image: edit.image } : {}) });
      setRows((rs) => rs.map((r) => (r.slug === edit.slug ? edit : r)));
      toast("Department saved");
      setEdit(null);
    } catch (e) { toast((e as Error).message, "error"); } finally { setSaving(false); }
  };

  return (
    <>
      <div><h1 className="text-[26px] font-bold tracking-tight">Departments</h1><p className="mt-1 text-sm text-ink-2">{rows.filter((r) => r.published).length} of {rows.length} published on the website.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {rows.map((d) => (
          <article key={d.slug} className="panel flex flex-col overflow-hidden transition hover:shadow-[0_12px_24px_-18px_rgb(15_23_42/0.3)]">
            <div className="relative h-[140px] bg-teal-tint"><Image src={d.image} alt="" fill sizes="300px" className={clsx("object-cover", !d.published && "opacity-60 grayscale")} /></div>
            <div className="flex flex-1 flex-col gap-2 px-[18px] py-4">
              <div className="flex items-start justify-between gap-2"><h2 className="text-[15px] leading-snug font-bold">{d.name}</h2><span className={clsx("badge", d.published ? "bg-teal-tint text-teal-dark" : "bg-slate-100 text-slate-600")}>{d.published ? "Live" : "Hidden"}</span></div>
              <p lang="ar" className="font-[family-name:var(--font-arabic)] text-[13px] text-ink-2">{d.nameAr}</p>
              <p className="text-xs text-ink-2">{d.doctorCount} doctors · {d.services.length} services</p>
            </div>
            <div className="flex items-center justify-between border-t border-[#eef2f6] px-[18px] py-3">
              <label className="flex items-center gap-2.5 text-[13px] text-slate-700"><Switch checked={d.published} onChange={(v) => (v ? setPublished(d, true) : setConfirm(d))} label={`Publish ${d.name}`} />Published</label>
              <button type="button" className="a-btn-ghost h-8 text-[13px]" onClick={() => setEdit({ ...d })}>Edit</button>
            </div>
          </article>
        ))}
      </div>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={`Unpublish ${confirm?.name ?? ""}?`} role="alertdialog"
        footer={<><button type="button" className="a-btn-ghost" onClick={() => setConfirm(null)}>Keep published</button><button type="button" className="a-btn-danger-solid" onClick={() => confirm && setPublished(confirm, false)}>Unpublish</button></>}>
        <p className="text-sm leading-relaxed text-slate-600">It will be hidden from the website (department pages and navigation). Existing appointments are not affected.</p>
      </Modal>

      <Modal wide open={!!edit} onClose={() => !saving && setEdit(null)} title="Edit department"
        footer={<><button type="button" className="a-btn-ghost" onClick={() => setEdit(null)}>Cancel</button><button type="button" className="a-btn-primary" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save department"}</button></>}>
        {edit && (
          <div className="flex flex-col gap-4">
            <ImageUpload value={edit.image} folder="departments" label="Upload department image" onChange={(url) => setEdit({ ...edit, image: url })} />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div><span className="a-label">Name (English)</span><div className="a-input flex items-center bg-slate-50 text-slate-600">{edit.name}</div></div>
              <div><span className="a-label">Name (Arabic)</span><div lang="ar" dir="rtl" className="a-input flex items-center bg-slate-50 font-[family-name:var(--font-arabic)] text-slate-600">{edit.nameAr}</div></div>
            </div>
            <div><label htmlFor="dp-t" className="a-label">Short description</label><textarea id="dp-t" rows={2} className="a-input" value={edit.tagline} onChange={(e) => setEdit({ ...edit, tagline: e.target.value })} /><p className="mt-1 text-xs text-ink-2">Shown on department cards.</p></div>
            <div><label htmlFor="dp-i" className="a-label">Full description</label><textarea id="dp-i" rows={5} className="a-input" value={edit.intro} onChange={(e) => setEdit({ ...edit, intro: e.target.value })} /></div>
            <div><span className="a-label">URL</span><div className="a-input flex items-center bg-slate-50 text-slate-600">/departments/{edit.slug}</div></div>
          </div>
        )}
      </Modal>
    </>
  );
}
