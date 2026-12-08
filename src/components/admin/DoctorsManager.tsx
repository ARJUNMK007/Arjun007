"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { departments, type Doctor } from "@/lib/clinic";
import { Drawer, Switch, api, useToast } from "./ui";
import { ImageUpload } from "./ImageUpload";

type Row = Doctor & { published: boolean };

export function DoctorsManager({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [team, setTeam] = useState<"all" | "medical" | "dental">("all");
  const [edit, setEdit] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((d) => (team === "all" || d.team === team) && (!s || `${d.name} ${d.role}`.toLowerCase().includes(s)));
  }, [rows, q, team]);

  const save = async () => {
    if (!edit) return;
    setSaving(true);
    try {
      const quals = edit.qualifications.map((x) => x.trim()).filter(Boolean);
      await api(`/api/admin/doctors/${edit.slug}`, { method: "PUT", body: JSON.stringify({ published: edit.published, bio: edit.bio?.trim() || null, qualifications: quals, role: edit.role, ...(edit.image.startsWith("http") ? { image: edit.image } : {}) }) });
      setRows((rs) => rs.map((r) => (r.slug === edit.slug ? { ...edit, qualifications: quals } : r)));
      toast(`${edit.name} saved`);
      setEdit(null);
      router.refresh();
    } catch (e) { toast((e as Error).message, "error"); } finally { setSaving(false); }
  };

  const togglePublished = async (d: Row) => {
    try {
      await api(`/api/admin/doctors/${d.slug}`, { method: "PUT", body: JSON.stringify({ published: !d.published }) });
      setRows((rs) => rs.map((r) => (r.slug === d.slug ? { ...r, published: !d.published } : r)));
      toast(`${d.name} ${d.published ? "hidden from" : "shown on"} the website`);
    } catch (e) { toast((e as Error).message, "error"); }
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[26px] font-bold tracking-tight">Doctors</h1><p className="mt-1 text-sm text-ink-2">{rows.length} doctors · Manage profiles, qualifications and website visibility.</p></div>
      </div>
      <section className="panel" aria-label="Doctor list">
        <div className="flex flex-wrap justify-between gap-2.5 border-b border-[#eef2f6] px-5 py-3.5">
          <label className="relative min-w-[220px] flex-1 sm:max-w-[340px]"><span className="sr-only">Search doctors</span>
            <Search className="pointer-events-none absolute top-3 left-3 size-4 text-slate-400" aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search doctors" className="a-input pl-9" />
          </label>
          <div role="group" aria-label="Team" className="inline-flex gap-0.5 rounded-[10px] bg-slate-100 p-[3px]">
            {(["all", "medical", "dental"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={team === t} onClick={() => setTeam(t)} className={`h-8 rounded-lg px-3 text-[13px] font-semibold capitalize ${team === t ? "bg-white text-ink shadow-sm" : "text-ink-2"}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead><tr><th scope="col">Doctor</th><th scope="col">Specialisation</th><th scope="col">Department</th><th scope="col">Nationality</th><th scope="col">Qualifications</th><th scope="col">Website</th><th scope="col" className="!text-right">Actions</th></tr></thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.slug}>
                  <td><div className="flex items-center gap-3"><Image src={d.image} alt="" width={40} height={40} className="size-10 rounded-[10px] bg-teal-tint object-cover object-top" /><div><div className="font-semibold">{d.name}</div><div lang="ar" className="font-[family-name:var(--font-arabic)] text-xs text-ink-2">{d.nameAr}</div></div></div></td>
                  <td>{d.role}</td>
                  <td>{departments.find((x) => x.slug === d.department)?.short}</td>
                  <td className="text-slate-600">{d.nationality}</td>
                  <td>{d.qualifications.length ? <span className="text-[13px]">{d.qualifications.length} listed</span> : <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">Missing</span>}</td>
                  <td><label className="flex items-center gap-2 text-[13px]"><Switch checked={d.published} onChange={() => togglePublished(d)} label={`Show ${d.name} on website`} />{d.published ? "Published" : "Hidden"}</label></td>
                  <td className="text-right"><button type="button" className="a-btn-ghost h-8 text-[13px]" onClick={() => setEdit({ ...d, qualifications: d.qualifications.length ? [...d.qualifications] : [""] })}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="px-6 py-12 text-center text-sm text-ink-2">No doctors match your search.</p>}
        </div>
      </section>

      <Drawer open={!!edit} onClose={() => !saving && setEdit(null)} title={edit ? `Edit ${edit.name}` : ""} subtitle="Doctor profile"
        footer={<><button type="button" className="a-btn-ghost" onClick={() => setEdit(null)}>Cancel</button><button type="button" className="a-btn-primary flex-1" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save doctor"}</button></>}>
        {edit && (
          <div className="flex flex-col gap-5">
            <ImageUpload value={edit.image} folder="doctors" label="Replace profile photo" onChange={(url) => setEdit({ ...edit, image: url })} />
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div><span className="a-label">Name (English)</span><div className="a-input flex items-center bg-slate-50 text-slate-600">{edit.name}</div></div>
              <div><span className="a-label">Name (Arabic)</span><div lang="ar" dir="rtl" className="a-input flex items-center bg-slate-50 font-[family-name:var(--font-arabic)] text-slate-600">{edit.nameAr}</div></div>
              <div><label htmlFor="d-role" className="a-label">Specialisation</label><input id="d-role" className="a-input" value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })} /></div>
              <div><span className="a-label">Department</span><div className="a-input flex items-center bg-slate-50 text-slate-600">{departments.find((x) => x.slug === edit.department)?.name}</div></div>
            </div>
            <div>
              <span className="a-label">Qualifications</span>
              <div className="flex flex-col gap-2">
                {edit.qualifications.map((qv, i) => (
                  <div key={i} className="flex gap-2">
                    <input className="a-input" aria-label={`Qualification ${i + 1}`} placeholder="e.g. MBBS — University, Year" value={qv}
                      onChange={(e) => setEdit({ ...edit, qualifications: edit.qualifications.map((x, j) => (j === i ? e.target.value : x)) })} />
                    <button type="button" aria-label="Remove qualification" className="flex size-10 shrink-0 items-center justify-center rounded-[10px] text-slate-500 hover:bg-slate-100"
                      onClick={() => setEdit({ ...edit, qualifications: edit.qualifications.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button>
                  </div>
                ))}
                <button type="button" className="a-btn-ghost h-[34px] self-start text-[13px]" onClick={() => setEdit({ ...edit, qualifications: [...edit.qualifications, ""] })}><Plus className="size-3.5" />Add qualification</button>
              </div>
              <p className="mt-1.5 text-xs text-ink-2">Not listed in the clinic profile – collect from each doctor before publishing.</p>
            </div>
            <div><label htmlFor="d-bio" className="a-label">Short biography</label><textarea id="d-bio" rows={4} className="a-input" placeholder="Shown on the doctor’s profile page" value={edit.bio ?? ""} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} /></div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#eef2f6] px-4 py-3.5">
              <div><div className="text-sm font-semibold">Show on website</div><div className="text-xs text-ink-2">Listed on Doctors and bookable online</div></div>
              <Switch checked={edit.published} onChange={(v) => setEdit({ ...edit, published: v })} label="Show on website" />
            </div>
            <p className="text-xs text-ink-2">Weekly availability is set for the whole clinic in Appointment settings.</p>
          </div>
        )}
      </Drawer>
    </>
  );
}
