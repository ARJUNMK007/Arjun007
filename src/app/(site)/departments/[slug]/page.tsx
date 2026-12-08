import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { clinic, departments, getDepartment } from "@/lib/clinic";
import { getDepartments, getDoctors } from "@/lib/content";
import { DeptIcon } from "@/components/icons";
import { ImageReveal, Reveal } from "@/components/motion";
import { Breadcrumbs, DoctorCard } from "@/components/site/ui";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return departments.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getDepartment((await params).slug);
  if (!d) return {};
  return { title: d.name, description: d.intro, alternates: { canonical: `/departments/${d.slug}` }, openGraph: { images: [d.image] } };
}

const RELATED: Record<string, string[]> = {
  "general-medicine-emergency": ["laboratory", "radiology-imaging", "internal-medicine"],
  "internal-medicine": ["laboratory", "radiology-imaging", "general-medicine-emergency"],
  "obstetrics-gynecology": ["radiology-imaging", "laboratory", "general-medicine-emergency"],
  dental: ["radiology-imaging", "general-medicine-emergency", "internal-medicine"],
  orthopedics: ["radiology-imaging", "general-medicine-emergency", "laboratory"],
  "radiology-imaging": ["orthopedics", "obstetrics-gynecology", "internal-medicine"],
  laboratory: ["internal-medicine", "residency-medical-test", "general-medicine-emergency"],
  "residency-medical-test": ["laboratory", "radiology-imaging", "general-medicine-emergency"],
};

export const revalidate = 60;

export default async function DepartmentPage({ params }: Props) {
  const slug = (await params).slug;
  const [depts, doctors] = await Promise.all([getDepartments(), getDoctors()]);
  const d = depts.find((x) => x.slug === slug);
  if (!d) notFound();
  const team = doctors.filter((x) => x.department === d.slug);
  const related = (RELATED[d.slug] ?? []).map((s) => getDepartment(s)!).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "MedicalClinic", name: `${clinic.name} – ${d.name}`,
    address: { "@type": "PostalAddress", streetAddress: clinic.address, addressLocality: "Jeddah", addressCountry: "SA" },
    telephone: clinic.phoneTel, availableService: d.services.map((s) => ({ "@type": "MedicalProcedure", name: s.title })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section aria-labelledby="dd-h" className="relative -mt-[84px] overflow-hidden bg-teal-deep pt-[84px] text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:56px_56px]" />
        <div className="container-x relative grid items-end gap-14 pt-14 pb-16 lg:grid-cols-[1.2fr_1fr] lg:pb-[72px]">
          <div className="flex flex-col gap-6">
            <Breadcrumbs light items={[{ href: "/", label: "Home" }, { href: "/departments", label: "Departments" }, { label: d.name }]} />
            <div className="flex items-center gap-3.5">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-white/10 text-teal-light"><DeptIcon icon={d.icon} size={26} strokeWidth={1.6} /></span>
              <span lang="ar" className="font-[family-name:var(--font-arabic)] text-lg text-teal-light">{d.nameAr}</span>
            </div>
            <h1 id="dd-h" className="h1 animate-fade-up text-white">{d.name}</h1>
            <p className="max-w-[600px] animate-fade-up text-[19px] leading-relaxed text-[#c7dfe2] [animation-delay:120ms]">{d.tagline}</p>
            <div className="mt-2 flex flex-wrap gap-3.5">
              <Link href={`/book?department=${d.slug}`} className="btn-white">Book with {d.short}</Link>
              {team.length > 0 && <a href="#team" className="btn-outline-light">Meet the specialists</a>}
            </div>
          </div>
          <ImageReveal className="zoom relative hidden h-[420px] rounded-[32px_32px_32px_160px] bg-teal-dark lg:block">
            <Image src={d.image} alt={d.imageAlt} fill priority sizes="40vw" className="object-cover" />
          </ImageReveal>
        </div>
      </section>

      <section aria-labelledby="ov-h" className="section">
        <div className="container-x grid items-start gap-14 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex flex-col gap-12">
            <div className="flex flex-col gap-5">
              <span className="eyebrow">Overview</span>
              <h2 id="ov-h" className="h2">About the {d.short} {d.slug === "dental" ? "clinic" : "department"}</h2>
              <p className="prose-muted text-[17px]">{d.intro}</p>
            </div>
            <div className="flex flex-col gap-3">
              <h2 className="mb-2 text-2xl font-bold">Services we offer</h2>
              {d.services.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.04}>
                  <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-5 rounded-[20px] border border-line p-6 transition hover:border-teal-light hover:bg-surface-2">
                    <span className="text-lg font-extrabold text-teal" style={{ fontFamily: "var(--font-heading)" }}>0{i + 1}</span>
                    <div><h3 className="text-lg leading-snug font-bold">{s.title}</h3><p className="mt-1.5 text-[15px] leading-relaxed text-ink-2">{s.description}</p></div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <aside className="flex flex-col gap-5 lg:sticky lg:top-28">
            <div className="flex flex-col gap-5 rounded-[28px] bg-surface-2 p-8">
              <h2 className="text-[22px] font-bold">Book a consultation</h2>
              <p className="text-[15px] leading-relaxed text-ink-2">Choose a specialist and a preferred time. Our team confirms your appointment by WhatsApp.</p>
              <Link href={`/book?department=${d.slug}`} className="btn-primary w-full">Book an Appointment</Link>
              <a href={`tel:${clinic.phoneTel}`} className="btn-ghost w-full">Call {clinic.phoneDisplay}</a>
            </div>
            <div className="flex flex-col gap-4 rounded-[28px] border border-line p-7">
              <h2 className="text-[13px] font-bold tracking-[0.14em] text-ink-2 uppercase">Works closely with</h2>
              {related.map((r) => (
                <Link key={r.slug} href={`/departments/${r.slug}`} className="flex justify-between text-[15px] font-semibold hover:text-teal">{r.name} <span className="text-teal" aria-hidden="true">→</span></Link>
              ))}
            </div>
          </aside>
        </div>
      </section>

      {team.length > 0 && (
        <section id="team" aria-labelledby="tm-h" className="section scroll-mt-24 bg-surface-2">
          <div className="container-x">
            <div className="mb-12 flex flex-col gap-4"><span className="eyebrow">Specialists</span><h2 id="tm-h" className="h2">Your {d.short} team</h2></div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{team.map((t) => <DoctorCard key={t.slug} d={t} />)}</div>
          </div>
        </section>
      )}

      <section aria-labelledby="rel-h" className="section">
        <div className="container-x">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-6"><h2 id="rel-h" className="text-[34px] font-bold tracking-tight">Other departments</h2><Link href="/departments" className="font-semibold text-teal">All departments →</Link></div>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/departments/${r.slug}`} className="card lift zoom overflow-hidden">
                <div className="relative h-[180px]"><Image src={r.image} alt="" fill sizes="33vw" className="object-cover" /></div>
                <div className="p-[22px] text-lg font-bold" style={{ fontFamily: "var(--font-heading)" }}>{r.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
