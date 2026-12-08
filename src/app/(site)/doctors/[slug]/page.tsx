import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Briefcase, GraduationCap, Award, Stethoscope } from "lucide-react";
import { clinic, doctors, getDepartment, getDoctor } from "@/lib/clinic";
import { getDoctors } from "@/lib/content";
import { ImageReveal } from "@/components/motion";
import { WhatsAppIcon } from "@/components/icons";
import { Breadcrumbs, Placeholder } from "@/components/site/ui";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return doctors.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getDoctor((await params).slug);
  if (!d) return {};
  return { title: `${d.name} – ${d.role}`, description: `${d.name}, ${d.role} at ${clinic.name}, Jeddah. Book an appointment online.`, alternates: { canonical: `/doctors/${d.slug}` }, openGraph: { images: [d.image] } };
}

export const revalidate = 60;

export default async function DoctorProfilePage({ params }: Props) {
  const slug = (await params).slug;
  const all = await getDoctors();
  const d = all.find((x) => x.slug === slug);
  if (!d) notFound();
  const dept = getDepartment(d.department)!;
  const colleagues = all.filter((x) => x.department === d.department && x.slug !== d.slug);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Physician", name: d.name, medicalSpecialty: d.role, image: d.image,
    worksFor: { "@type": "MedicalClinic", name: clinic.name, telephone: clinic.phoneTel },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section aria-labelledby="pf-h" className="page-hero grid-bg -mt-[84px] pt-[84px]">
        <div className="container-x relative z-10 pt-12 pb-20">
          <div className="mb-9"><Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/doctors", label: "Our Doctors" }, { label: d.name }]} /></div>
          <div className="grid items-start gap-16 lg:grid-cols-[420px_minmax(0,1fr)]">
            <div className="relative mx-auto w-full max-w-[420px]">
              <ImageReveal className="relative h-[520px] overflow-hidden rounded-[200px_200px_32px_32px] bg-gradient-to-b from-[#eaf5f7] to-[#cfe7eb] shadow-[0_50px_90px_-50px_rgb(20_84_91/0.5)]">
                <Image src={d.image} alt={`Portrait of ${d.name}`} fill priority sizes="420px" className="object-cover object-top" />
              </ImageReveal>
              <div className="absolute inset-x-6 -bottom-7 flex items-center justify-between gap-3 rounded-[20px] border border-line bg-white px-5 py-4 shadow-[0_24px_48px_-28px_rgb(23_43_58/0.35)]">
                <div><div className="text-[13px] text-ink-2">Department</div><div className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>{dept.name}</div></div>
                <span className="flex size-11 items-center justify-center rounded-xl bg-teal-tint text-teal"><Stethoscope className="size-[22px]" aria-hidden="true" /></span>
              </div>
            </div>
            <div className="flex flex-col gap-6 pt-6">
              <div className="flex flex-wrap gap-2"><span className="chip">{dept.short}</span><span className="chip bg-slate-100 text-slate-600">{d.nationality}</span></div>
              <h1 id="pf-h" className="h1 animate-fade-up">{d.name}</h1>
              <p lang="ar" dir="rtl" className="text-left font-[family-name:var(--font-arabic)] text-2xl font-medium text-teal">{d.nameAr}</p>
              <p className="text-xl font-medium">{d.role}</p>
              <div className="mt-2 flex flex-wrap gap-3.5">
                <Link href={`/book?doctor=${d.slug}`} className="btn-primary">Book an Appointment</Link>
                <a href={`https://wa.me/${clinic.whatsappIntl}`} target="_blank" rel="noopener noreferrer" className="btn-ghost"><WhatsAppIcon /> Ask on WhatsApp</a>
              </div>
              <dl className="mt-5 grid gap-3 sm:grid-cols-3">
                {[["Speciality", d.role], ["Nationality", d.nationality], ["Clinic", "Aziziyah, Jeddah"]].map(([k, v]) => (
                  <div key={k} className="rounded-[18px] border border-line bg-white p-5"><dt className="text-[13px] text-ink-2">{k}</dt><dd className="mt-1.5 font-bold" style={{ fontFamily: "var(--font-heading)" }}>{v}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Profile details" className="section">
        <div className="container-x grid items-start gap-14 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex flex-col gap-14">
            <div className="flex flex-col gap-4">
              <span className="eyebrow">About</span>
              {d.bio ? <p className="prose-muted text-[17px]">{d.bio}</p> : <Placeholder>Professional biography to be provided by the clinic and managed from Admin › Doctors.</Placeholder>}
            </div>
            <div className="flex flex-col gap-4">
              <span className="eyebrow">Qualifications</span>
              {d.qualifications.length ? (
                <ul className="flex flex-col gap-3">{d.qualifications.map((q) => <li key={q} className="card flex items-center gap-4 p-5"><GraduationCap className="text-teal" aria-hidden="true" />{q}</li>)}</ul>
              ) : (
                <div className="flex flex-col gap-3">
                  {[[GraduationCap, "Degree", "Institution · Year"], [Award, "Board certification / fellowship", "Awarding body · Year"], [Briefcase, "Years of experience", "Previous appointments"]].map(([Icon, a, b]) => {
                    const I = Icon as typeof GraduationCap;
                    return (
                      <Placeholder key={a as string} className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-4 !p-5">
                        <span className="icon-tile size-[52px] rounded-[14px]"><I className="size-[22px]" aria-hidden="true" /></span>
                        <div><div className="font-bold">[{a as string}]</div><div className="mt-1 text-sm text-slate-400">[{b as string}]</div></div>
                      </Placeholder>
                    );
                  })}
                  <p className="text-sm text-ink-2">Qualifications are not listed in the clinic profile and will appear here once provided.</p>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-4">
              <span className="eyebrow">Department services</span>
              <ul className="flex flex-wrap gap-2.5">
                {dept.services.map((s) => <li key={s.title} className="rounded-full bg-surface-2 px-4 py-3 text-[15px]">{s.title}</li>)}
              </ul>
            </div>
          </div>
          <aside className="flex flex-col gap-5 rounded-[28px] border border-line p-8 shadow-soft lg:sticky lg:top-28">
            <h2 className="text-[22px] font-bold">Request an appointment</h2>
            <p className="text-[15px] leading-relaxed text-ink-2">Clinic hours are set by our team. Request a preferred time and we will confirm by WhatsApp.</p>
            <Link href={`/book?doctor=${d.slug}`} className="btn-primary w-full">Book with {d.name.replace("Dr. ", "Dr. ").split(" ").slice(0, 2).join(" ")}</Link>
            <a href={`tel:${clinic.phoneTel}`} className="text-center text-[15px] font-semibold text-teal">or call {clinic.phoneDisplay}</a>
          </aside>
        </div>
      </section>

      {colleagues.length > 0 && (
        <section aria-labelledby="also-h" className="section bg-surface-2">
          <div className="container-x">
            <h2 id="also-h" className="mb-9 text-[34px] font-bold tracking-tight">Also in {dept.name}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {colleagues.map((c) => (
                <Link key={c.slug} href={`/doctors/${c.slug}`} className="card lift flex items-center gap-5 p-4">
                  <Image src={c.image} alt="" width={96} height={96} className="size-24 rounded-[20px] bg-teal-tint object-cover object-top" />
                  <div className="grow"><div className="text-[19px] font-bold" style={{ fontFamily: "var(--font-heading)" }}>{c.name}</div><div className="mt-1 text-[15px] text-ink-2">{c.role} · {c.nationality}</div></div>
                  <span className="pr-3 font-semibold text-teal" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
