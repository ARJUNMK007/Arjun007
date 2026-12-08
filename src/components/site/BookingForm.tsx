"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import clsx from "clsx";
import { clinic, departments, doctors } from "@/lib/clinic";
import { appointmentSchema, type AppointmentData, type AppointmentInput } from "@/lib/validation";
import type { DayAvailability } from "@/lib/availability";

type Success = { reference: string; status: string; date: string; time: string };

const fmtDay = (d: string) => new Date(`${d}T12:00:00Z`);
const DOW = (d: string) => fmtDay(d).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
const DAY = (d: string) => fmtDay(d).getUTCDate();
const LONG = (d: string) => fmtDay(d).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const MONTH = (d: string) => fmtDay(d).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const period = (t: string) => (Number(t.slice(0, 2)) < 12 ? "Morning" : Number(t.slice(0, 2)) < 17 ? "Afternoon" : "Evening");

function FieldError({ msg, id }: { msg?: string; id: string }) {
  if (!msg) return null;
  return <p id={id} className="field-error"><AlertCircle className="size-3.5" aria-hidden="true" />{msg}</p>;
}

export function BookingForm({ defaults }: { defaults: Partial<AppointmentInput> }) {
  const [days, setDays] = useState<DayAvailability[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<(Success & { name: string; phone: string; department: string; doctor: string }) | null>(null);

  const {
    register, handleSubmit, control, watch, setValue, setError, reset, formState: { errors, isSubmitting, submitCount },
  } = useForm<AppointmentInput, unknown, AppointmentData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { patientName: "", phone: "", email: "", department: "", doctor: "", date: "", time: "", message: "", company: "", ...defaults },
    mode: "onTouched",
  });

  const loadDays = () => {
    setLoadError(false);
    fetch("/api/availability", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j: { days: DayAvailability[] }) => setDays(j.days))
      .catch(() => setLoadError(true));
  };
  useEffect(loadDays, []);

  const [dept, doctor, date, time, message, name] = watch(["department", "doctor", "date", "time", "message", "patientName"]);
  const deptDoctors = useMemo(() => doctors.filter((d) => d.department === dept), [dept]);
  const day = days?.find((d) => d.date === date);
  const grouped = useMemo(() => {
    const g: Record<string, { time: string; available: boolean }[]> = {};
    day?.slots.forEach((s) => (g[period(s.time)] ??= []).push(s));
    return g;
  }, [day]);

  const errorCount = Object.keys(errors).length;

  const onSubmit = async (v: AppointmentData) => {
    setServerError(null);
    try {
      const res = await fetch("/api/appointments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
      const json = await res.json();
      if (!res.ok) {
        if (json.fieldErrors) for (const [k, m] of Object.entries(json.fieldErrors)) setError(k as keyof AppointmentInput, { message: String(m) });
        if (res.status === 409) loadDays();
        setServerError(json.error ?? "Something went wrong. Please try again.");
        return;
      }
      setSuccess({ ...json, name: v.patientName, phone: v.phone, department: v.department, doctor: v.doctor });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError("We couldn’t reach the server. Check your connection and try again.");
    }
  };

  const summary = [
    { k: "Patient", v: name?.trim() || "—" },
    { k: "Department", v: departments.find((d) => d.slug === dept)?.name || "—" },
    { k: "Doctor", v: doctors.find((d) => d.slug === doctor)?.name || (dept ? (deptDoctors.length ? "Any available" : "Assigned by department") : "—") },
    { k: "Date", v: date ? LONG(date) : "—" },
    { k: "Time", v: time || "—" },
  ];

  if (success) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-[760px]" role="status" aria-live="polite">
        <div className="card flex flex-col items-center gap-5 px-6 py-14 text-center shadow-soft md:px-12">
          <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="flex size-[84px] items-center justify-center rounded-full bg-teal-tint text-teal"><Check className="size-10" strokeWidth={2.4} aria-hidden="true" /></motion.span>
          <h1 className="h2">Request received, {success.name.split(" ")[0]}.</h1>
          <p className="lead max-w-[520px] text-[17px]">We’ll review your request and send a confirmation to <strong className="text-ink">{success.phone}</strong> on WhatsApp.</p>
          <div className="my-2 flex flex-col items-center gap-2.5 rounded-[20px] bg-surface-2 px-8 py-6">
            <span className="text-[13px] tracking-[0.06em] text-ink-2 uppercase">Appointment reference</span>
            <span className="text-3xl font-extrabold tracking-[0.04em] text-teal-dark" style={{ fontFamily: "var(--font-heading)" }}>{success.reference}</span>
            <span className={clsx("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold tracking-[0.08em]", success.status === "APPROVED" ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-900")}>
              <span className={clsx("size-[7px] rounded-full", success.status === "APPROVED" ? "bg-green-600" : "bg-amber-600")} />{success.status}
            </span>
          </div>
          <dl className="w-full border-t border-[#eef2f6] text-left">
            {[["Department", departments.find((d) => d.slug === success.department)?.name], ["Doctor", doctors.find((d) => d.slug === success.doctor)?.name ?? "Any available"], ["Date", LONG(success.date)], ["Time", success.time]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-[#eef2f6] py-3.5 text-[15px]"><dt className="text-ink-2">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
            ))}
          </dl>
          <p className="text-sm text-ink-2">Keep your reference number. If you need to change anything, call {clinic.phoneDisplay}.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn-ghost">Back to home</Link>
            <button type="button" className="btn-primary" onClick={() => { setSuccess(null); reset(); loadDays(); }}>Book another appointment</button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="card flex flex-col gap-10 p-6 shadow-soft md:p-10">
        <AnimatePresence>
          {(serverError || (submitCount > 0 && errorCount > 0)) && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} role="alert"
              className="flex items-start gap-3 rounded-[14px] border border-red-200 bg-red-50 px-[18px] py-4 text-[15px] text-red-800">
              <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <span>{serverError ?? `Please fix the highlighted fields (${errorCount}) to continue.`}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* honeypot */}
        <div aria-hidden="true" className="hidden"><label>Company<input tabIndex={-1} autoComplete="off" {...register("company")} /></label></div>

        <fieldset className="flex min-w-0 flex-col gap-5">
          <legend className="mb-5 flex items-center gap-3.5"><Step n={1} /><span className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>Your details</span></legend>
          <div className="grid gap-[18px] md:grid-cols-2">
            <div>
              <label htmlFor="b-name" className="field-label">Patient name <span className="text-red-700" aria-hidden="true">*</span></label>
              <input id="b-name" className="input" autoComplete="name" placeholder="Full name" aria-invalid={!!errors.patientName} aria-describedby="b-name-e" {...register("patientName")} />
              <FieldError id="b-name-e" msg={errors.patientName?.message} />
            </div>
            <div>
              <label htmlFor="b-phone" className="field-label">Mobile number <span className="text-red-700" aria-hidden="true">*</span></label>
              <input id="b-phone" type="tel" inputMode="tel" className="input" autoComplete="tel" placeholder="05X XXX XXXX" aria-invalid={!!errors.phone} aria-describedby="b-phone-e b-phone-h" {...register("phone")} />
              {errors.phone ? <FieldError id="b-phone-e" msg={errors.phone.message} /> : <p id="b-phone-h" className="mt-1.5 text-[13px] text-ink-2">Used for your WhatsApp confirmation.</p>}
            </div>
          </div>
          <div>
            <label htmlFor="b-email" className="field-label">Email address <span className="font-normal text-ink-2">(optional)</span></label>
            <input id="b-email" type="email" className="input" autoComplete="email" placeholder="name@example.com" aria-invalid={!!errors.email} aria-describedby="b-email-e" {...register("email")} />
            <FieldError id="b-email-e" msg={errors.email?.message} />
          </div>
        </fieldset>

        <fieldset className="flex min-w-0 flex-col gap-5">
          <legend className="mb-5 flex items-center gap-3.5"><Step n={2} /><span className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>Department &amp; doctor</span></legend>
          <Controller control={control} name="department" render={({ field }) => (
            <div role="radiogroup" aria-label="Department" aria-invalid={!!errors.department} aria-describedby="b-dept-e" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {departments.map((d) => {
                const on = field.value === d.slug;
                return (
                  <button key={d.slug} type="button" role="radio" aria-checked={on}
                    onClick={() => { field.onChange(d.slug); setValue("doctor", "", { shouldValidate: false }); }}
                    className={clsx("flex items-center gap-2.5 rounded-[14px] border px-4 py-3.5 text-left text-[15px] leading-snug transition",
                      on ? "border-teal bg-surface-2 font-semibold text-teal-dark shadow-[inset_0_0_0_1px_var(--color-teal)]" : "border-[#d5e3e6] bg-white hover:border-teal")}>
                    <span className={clsx("size-2 shrink-0 rounded-full", on ? "bg-teal" : "bg-teal-light")} aria-hidden="true" />{d.name}
                  </button>
                );
              })}
            </div>
          )} />
          <FieldError id="b-dept-e" msg={errors.department?.message} />
          <div>
            <label htmlFor="b-doc" className="field-label">Doctor</label>
            <select id="b-doc" className="input" disabled={!dept || deptDoctors.length === 0} aria-invalid={!!errors.doctor} aria-describedby="b-doc-h" {...register("doctor")}>
              <option value="">{!dept ? "Select a department first" : deptDoctors.length ? "Any available doctor" : "Assigned by the department"}</option>
              {deptDoctors.map((d) => <option key={d.slug} value={d.slug}>{d.name} — {d.role}</option>)}
            </select>
            {errors.doctor ? <FieldError id="b-doc-h" msg={errors.doctor.message} /> : (
              <p id="b-doc-h" className="mt-1.5 text-[13px] text-ink-2">{!dept ? "Doctors are filtered by the department you choose." : deptDoctors.length ? `${deptDoctors.length} doctor${deptDoctors.length > 1 ? "s" : ""} in this department.` : "No doctor selection needed for this service."}</p>
            )}
          </div>
        </fieldset>

        <fieldset className="flex min-w-0 flex-col gap-5">
          <legend className="mb-5 flex items-center gap-3.5"><Step n={3} /><span className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>Preferred date &amp; time</span></legend>
          {loadError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
              Couldn’t load available times.<button type="button" onClick={loadDays} className="font-semibold underline">Try again</button>
            </div>
          ) : !days ? (
            <div className="flex gap-2.5 overflow-hidden" aria-busy="true" aria-label="Loading available dates">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[70px] w-[68px] shrink-0 animate-pulse rounded-2xl bg-slate-100" />)}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between"><span className="text-[15px] font-semibold">{MONTH(date || days[0].date)}</span><span className="text-[13px] text-ink-2">Next {days.length} days</span></div>
              <Controller control={control} name="date" render={({ field }) => (
                <div role="radiogroup" aria-label="Preferred date" aria-describedby="b-date-e" className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1.5">
                  {days.map((d) => {
                    const open = d.slots.some((s) => s.available);
                    const on = field.value === d.date;
                    return (
                      <button key={d.date} type="button" role="radio" aria-checked={on} disabled={!open}
                        aria-label={`${LONG(d.date)}${open ? "" : ` – ${d.closedReason ?? "fully booked"}`}`}
                        onClick={() => { field.onChange(d.date); setValue("time", ""); }}
                        className={clsx("flex min-w-[68px] shrink-0 flex-col items-center gap-1 rounded-2xl border px-2 py-3 transition",
                          on ? "border-teal bg-teal text-white" : open ? "border-[#d5e3e6] bg-white hover:border-teal" : "cursor-not-allowed border-dashed border-slate-200 bg-slate-50 text-slate-400")}>
                        <span className="text-xs opacity-75">{DOW(d.date)}</span>
                        <span className="text-xl leading-none font-bold" style={{ fontFamily: "var(--font-heading)" }}>{DAY(d.date)}</span>
                        {!open && <span className="text-[10px]">{d.closedReason ?? "Full"}</span>}
                      </button>
                    );
                  })}
                </div>
              )} />
              <FieldError id="b-date-e" msg={errors.date?.message} />
              {date ? (
                <Controller control={control} name="time" render={({ field }) => (
                  <div className="flex flex-col gap-3.5" aria-describedby="b-time-e">
                    {Object.entries(grouped).map(([label, slots]) => (
                      <div key={label} className="flex flex-col gap-2.5">
                        <span className="text-[13px] font-semibold tracking-[0.06em] text-ink-2 uppercase">{label}</span>
                        <div role="radiogroup" aria-label={`${label} times`} className="flex flex-wrap gap-2">
                          {slots.map((s) => (
                            <button key={s.time} type="button" role="radio" aria-checked={field.value === s.time} disabled={!s.available}
                              onClick={() => field.onChange(s.time)}
                              className={clsx("h-11 rounded-xl border px-4 text-sm font-medium transition",
                                field.value === s.time ? "border-teal bg-teal text-white" : s.available ? "border-[#d5e3e6] bg-white hover:border-teal" : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through")}>
                              {s.time}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )} />
              ) : <p className="text-sm text-ink-2">Choose a date to see available times.</p>}
              <FieldError id="b-time-e" msg={errors.time?.message} />
            </>
          )}
        </fieldset>

        <fieldset className="flex min-w-0 flex-col gap-5">
          <legend className="mb-5 flex items-center gap-3.5"><Step n={4} /><span className="text-xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>Additional message</span></legend>
          <div>
            <label htmlFor="b-msg" className="field-label">Anything we should know? <span className="font-normal text-ink-2">(optional)</span></label>
            <textarea id="b-msg" rows={4} maxLength={500} className="input" placeholder="Symptoms, reason for visit, or questions" aria-invalid={!!errors.message} aria-describedby="b-msg-c" {...register("message")} />
            <p id="b-msg-c" className="mt-1.5 text-right text-[13px] text-ink-2">{(message ?? "").length} / 500</p>
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#eef2f6] pt-6">
          <p className="max-w-[360px] text-[13px] text-ink-2">By submitting, you agree to be contacted by {clinic.name} about this appointment.</p>
          <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="btn-primary h-[58px] w-full min-w-[240px] text-[17px] sm:w-auto">
            {isSubmitting ? <><Loader2 className="size-5 animate-spin" aria-hidden="true" />Submitting…</> : "Request Appointment"}
          </button>
        </div>
      </div>

      <aside className="flex flex-col gap-5 xl:sticky xl:top-28">
        <div className="card flex flex-col gap-[18px] p-7">
          <h2 className="text-[13px] font-bold tracking-[0.14em] text-ink-2 uppercase">Your request</h2>
          <dl className="flex flex-col gap-[18px]">
            {summary.map((s) => (
              <div key={s.k} className="flex justify-between gap-4 text-[15px]"><dt className="text-ink-2">{s.k}</dt><dd className={clsx("text-right font-semibold", s.v === "—" && "text-slate-400")}>{s.v}</dd></div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-[18px] rounded-[28px] bg-teal-dark p-7 text-white">
          <h2 className="text-lg font-bold">What happens next</h2>
          <ol className="flex flex-col gap-4 text-sm leading-normal text-[#d8eff2]">
            <li className="flex gap-3"><Num n={1} /><span>You receive a reference number — status <strong className="text-amber-200">Pending</strong>.</span></li>
            <li className="flex gap-3"><Num n={2} /><span>Our team reviews availability with the doctor.</span></li>
            <li className="flex gap-3"><Num n={3} /><span>You get a WhatsApp confirmation once approved.</span></li>
          </ol>
        </div>
        <a href={`tel:${clinic.phoneTel}`} className="flex items-center gap-3 rounded-[20px] border border-line bg-white px-[22px] py-[18px] text-sm">
          <span className="font-bold text-red-700">Emergency?</span><span>Call {clinic.phoneDisplay} — open 24/7</span>
        </a>
      </aside>
    </form>
  );
}

const Step = ({ n }: { n: number }) => <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-tint text-sm font-bold text-teal">{n}</span>;
const Num = ({ n }: { n: number }) => <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/15 font-bold">{n}</span>;
