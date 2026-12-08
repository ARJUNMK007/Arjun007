"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Loader2, Upload } from "lucide-react";

/** Direct-to-Cloudinary signed upload. The API secret stays on the server (see /api/admin/upload-signature). */
export function ImageUpload({ value, onChange, folder, label = "Upload image" }: { value?: string; onChange: (url: string) => void; folder: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setError(null);
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    if (file.size > 8 * 1024 * 1024) return setError("Images must be under 8 MB.");
    setBusy(true);
    try {
      const sigRes = await fetch("/api/admin/upload-signature", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ folder }) });
      const sig = await sigRes.json();
      if (!sigRes.ok) throw new Error(sig.error ?? "Upload is not available.");
      const fd = new FormData();
      fd.append("file", file); fd.append("api_key", sig.apiKey); fd.append("timestamp", String(sig.timestamp));
      fd.append("signature", sig.signature); fd.append("folder", sig.folder);
      const up = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: "POST", body: fd });
      const json = await up.json();
      if (!up.ok) throw new Error(json.error?.message ?? "Upload failed.");
      onChange(json.secure_url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        {value && <Image src={value} alt="" width={88} height={88} className="size-[88px] rounded-2xl bg-teal-tint object-cover object-top" />}
        <button type="button" onClick={() => input.current?.click()} disabled={busy}
          className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-[#c9dce0] bg-[#fafdfd] p-[18px] text-center transition hover:border-teal hover:bg-surface-2">
          {busy ? <Loader2 className="size-5 animate-spin text-teal" /> : <Upload className="size-5 text-teal" aria-hidden="true" />}
          <span className="text-[13px] font-semibold text-teal-dark">{busy ? "Uploading…" : label}</span>
          <span className="text-xs text-ink-2">JPG or PNG, up to 8 MB · stored on Cloudinary</span>
        </button>
        <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      </div>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
