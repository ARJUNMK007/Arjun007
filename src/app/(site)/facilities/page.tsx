import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ImageReveal, Parallax, Reveal } from "@/components/motion";
import { Breadcrumbs } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Clinic Facilities",
  description: "24/7 emergency department, digital radiology (X-ray, ultrasound, CT), automated laboratory, dental clinic and residency screening.",
  alternates: { canonical: "/facilities" },
};

const FACILITIES = [
  { n: "01", t: "Emergency Department", h: "Ready around the clock.", img: "/images/values.jpg", alt: "Patient monitoring equipment in the emergency department",
    p: "Our Emergency Department operates seamlessly 24/7 with fully equipped medical and nursing teams, ready to manage critical conditions at any time. Advanced equipment enables instant vital-sign monitoring and swift clinical decisions.",
    chips: ["24/7 readiness", "Vital-sign monitoring", "Specialist referral"] },
  { n: "02", t: "Radiology & Imaging", h: "Clear images, low exposure.", img: "/images/radiology.jpg", alt: "Radiologist reviewing digital X-ray images",
    p: "Digital X-ray, ultrasound and CT imaging using modern systems designed to minimize radiation exposure while maintaining exceptional clarity. Reports reach treating physicians promptly — with complete patient privacy throughout the examination.",
    chips: ["Digital X-ray", "Ultrasound", "CT"] },
  { n: "03", t: "Laboratory", h: "Automated, accurate, fast.", img: "/images/lab.jpg", alt: "Laboratory technician handling blood samples",
    p: "Our laboratory adheres to the highest international standards of quality and accuracy. Advanced automated testing technologies deliver fast, precise results — and our stat lab is directly integrated with the emergency department.",
    chips: ["Blood chemistry & hematology", "Hormonal & endocrine", "Immunology & serology"] },
  { n: "04", t: "Dental Clinic", h: "Comfort-first dentistry.", img: "/images/dental.jpg", alt: "Close-up of a healthy smile",
    p: "Advanced therapeutic and cosmetic techniques with the highest quality standards — from diagnosis and orthodontics to gentle surgical extractions.",
    chips: ["Orthodontics", "Periodontics", "Endodontics"] },
];

export default function FacilitiesPage() {
  return (
    <>
      <section aria-labelledby="fc-h" className="relative -mt-[84px] h-[620px] overflow-hidden bg-teal-deep">
        <Parallax amount={12} className="absolute -inset-y-16 inset-x-0">
          <Image src="/images/corridor.jpg" alt="Clinic corridor with medical staff" fill priority sizes="100vw" className="object-cover" />
        </Parallax>
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(15_63_69/0.95)_0%,rgb(15_63_69/0.75)_45%,rgb(15_63_69/0.2)_100%)]" />
        <div className="container-x relative flex h-full flex-col justify-center gap-6 pt-[84px] text-white">
          <Breadcrumbs light items={[{ href: "/", label: "Home" }, { label: "Clinic Facilities" }]} />
          <h1 id="fc-h" className="h1 max-w-[760px] animate-fade-up text-white">Facilities designed around fast, precise answers.</h1>
          <p className="max-w-[560px] animate-fade-up text-[19px] leading-relaxed text-[#d8eff2] [animation-delay:120ms]">Emergency care, imaging and laboratory work side by side — so your physician has what they need, when they need it.</p>
        </div>
      </section>

      <section aria-label="Facilities" className="section">
        <div className="container-x flex flex-col gap-24 md:gap-28">
          {FACILITIES.map((f, i) => (
            <article key={f.n} className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
              <ImageReveal className={clsx("zoom relative h-[360px] rounded-[32px] bg-[#e3f0f2] md:h-[500px]", i % 2 && "lg:order-2")}>
                <Image src={f.img} alt={f.alt} fill sizes="(min-width:1024px) 700px, 100vw" className="object-cover" />
              </ImageReveal>
              <Reveal className="flex flex-col gap-5">
                <span className="eyebrow">{f.n} · {f.t}</span>
                <h2 className="h2">{f.h}</h2>
                <p className="prose-muted text-[17px]">{f.p}</p>
                <div className="flex flex-wrap gap-2.5">{f.chips.map((c) => <span key={c} className="chip">{c}</span>)}</div>
              </Reveal>
            </article>
          ))}

          <article className="grid items-center gap-12 rounded-[var(--radius-xl)] bg-surface-2 p-8 md:p-16 lg:grid-cols-2">
            <div className="flex flex-col gap-5">
              <span className="eyebrow">05 · Residency screening</span>
              <h2 className="h2">A dedicated, expedited workflow.</h2>
              <p className="prose-muted text-[17px]">MOH-compliant screening for individuals and companies, with results submitted digitally via Efada to the Passports system.</p>
            </div>
            <ol className="flex flex-col gap-3">
              {["Laboratory blood panels", "Chest X-ray & clinical examination", "Results via Efada → Absher / Muqeem"].map((s, i) => (
                <li key={s} className="flex items-center gap-4 rounded-[18px] bg-white px-5 py-[18px]"><span className="w-7 text-xl font-extrabold text-teal">{i + 1}</span><span>{s}</span></li>
              ))}
            </ol>
          </article>
        </div>
      </section>

      <section className="pb-20 md:pb-28">
        <div className="container-x flex flex-wrap items-center justify-between gap-6 border-t border-line pt-14">
          <h2 className="text-[34px] font-bold tracking-tight">See more in our gallery.</h2>
          <div className="flex flex-wrap gap-3.5"><Link href="/gallery" className="btn-ghost">Open gallery</Link><Link href="/book" className="btn-primary">Book an Appointment</Link></div>
        </div>
      </section>
    </>
  );
}
