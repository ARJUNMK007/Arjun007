"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { contactSchema, type ContactInput } from "@/lib/validation";

export function ContactForm({ topic = "general" }: { topic?: ContactInput["topic"] }) {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema), defaultValues: { name: "", phone: "", topic, message: "", company: "" }, mode: "onTouched",
  });

  const onSubmit = async (v: ContactInput) => {
    setServerError(null);
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) }).catch(() => null);
    if (!res) return setServerError("We couldn’t reach the server. Please try again.");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (json.fieldErrors) for (const [k, m] of Object.entries(json.fieldErrors)) setError(k as keyof ContactInput, { message: String(m) });
      return setServerError(json.error ?? "Something went wrong.");
    }
    setSent(true);
  };

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 py-6">
        <span className="flex size-16 items-center justify-center rounded-full bg-green-100 text-green-700"><Check className="size-8" strokeWidth={2.4} aria-hidden="true" /></span>
        <h2 className="text-[26px] font-bold">Thank you — message received.</h2>
        <p className="text-ink-2">Our team will get back to you shortly.</p>
        <button type="button" className="btn-ghost" onClick={() => { reset(); setSent(false); }}>Send another message</button>
      </div>
    );
  }

  const err = (k: keyof ContactInput) => errors[k]?.message && <p className="field-error"><AlertCircle className="size-3.5" aria-hidden="true" />{errors[k]?.message}</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <div><h2 className="text-[26px] font-bold">Send us a message</h2><p className="mt-1.5 text-[15px] text-ink-2">For appointments, please use <Link href="/book" className="font-semibold text-teal">online booking</Link>.</p></div>
      {serverError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{serverError}</p>}
      <div aria-hidden="true" className="hidden"><input tabIndex={-1} autoComplete="off" {...register("company")} /></div>
      <div className="grid gap-[18px] sm:grid-cols-2">
        <div><label htmlFor="c-name" className="field-label">Full name</label><input id="c-name" className="input" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />{err("name")}</div>
        <div><label htmlFor="c-phone" className="field-label">Mobile number</label><input id="c-phone" type="tel" className="input" placeholder="05X XXX XXXX" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />{err("phone")}</div>
      </div>
      <div>
        <label htmlFor="c-topic" className="field-label">Topic</label>
        <select id="c-topic" className="input" {...register("topic")}>
          <option value="general">General enquiry</option><option value="packages">Health packages</option>
          <option value="corporate">Corporate residency screening</option><option value="feedback">Feedback</option>
        </select>
      </div>
      <div><label htmlFor="c-msg" className="field-label">Message</label><textarea id="c-msg" rows={4} className="input" placeholder="How can we help?" aria-invalid={!!errors.message} {...register("message")} />{err("message")}</div>
      <button type="submit" disabled={isSubmitting} className="btn-primary self-start">
        {isSubmitting ? <><Loader2 className="size-5 animate-spin" aria-hidden="true" />Sending…</> : "Send message"}
      </button>
    </form>
  );
}
