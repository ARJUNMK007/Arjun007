import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import clsx from "clsx";
import { clinic } from "@/lib/clinic";
import { getDepartments, getDoctors } from "@/lib/content";
import { DeptIcon } from "@/components/icons";
import { Reveal } from "@/components/motion";
import { Arrow, Breadcrumbs } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Departments",
  description: "Emergency, internal medicine, OB/GYN, dental, orthopedics, radiology, laboratory and residency medical tests – eight departments, one integrated team.",
  alternates: { canonical: "/departments" },
};

export const revalidate = 60;

export default async function DepartmentsPage() {
  const [departments, doctors] = await Promise.all([getDepartments(), getDoctors()]);
  const doctorsIn = (slug: string) => doctors.filter((d) => d.department === slug);
  return (
    <>
      <section className="page-hero grid-bg -mt-[84px] pt-[84px]">
        <div className="container-x relative z-10 flex flex-col gap-6 pt-14 pb-12 md:pt-[72px]">
          <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Departments" }]} />
          <div className="flex flex-wrap items-end justify-between gap-8">
            <h1 className="h1 max-w-[760px] animate-fade-up">Eight departments. One integrated team.</h1>
            <p className="lead max-w-[440px] text-[17px]">Our emergency department, specialist clinics, imaging and laboratory work side by side — so referrals and results move without delay.</p>
          </div>
          <nav aria-label="Jump to department" className="flex gap-2 overflow-x-auto pt-2 pb-1">
            {departments.map((d) => (
              <a key={d.slug} href={`#${d.slug}`} className="rounded-full border border-line bg-white px-4 py-2.5 text-sm font-medium whitespace-nowrap transition hover:border-teal hover:text-teal">{d.short}</a>
            ))}
          </nav>
        </div>
      </section>

      <section aria-label="All departments">
        <div className="container-x">
          {departments.map((d, i) => {
            const team = doctorsIn(d.slug);
            return (
              <article key={d.slug} id={d.slug} className="grid scroll-mt-28 items-center gap-8 border-b border-line py-14 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
                <Reveal className={clsx("zoom relative h-[320px] rounded-[28px] bg-[#e3f0f2] md:h-[420px]", i % 2 && "lg:order-2")}>
                  <Image src={d.image} alt={d.imageAlt} fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
                  <span className="absolute top-5 left-5 flex size-14 items-center justify-center rounded-2xl bg-white/95 text-teal"><DeptIcon icon={d.icon} size={26} strokeWidth={1.6} /></span>
                </Reveal>
                <Reveal className="flex flex-col gap-5" delay={0.08}>
                  <div className="flex items-center gap-3.5"><span className="text-sm font-bold text-teal">0{i + 1}</span><span lang="ar" className="font-[family-name:var(--font-arabic)] text-base text-ink-2">{d.nameAr}</span></div>
                  <h2 className="text-[clamp(1.75rem,2.6vw,2.4rem)] leading-tight font-bold tracking-[-0.02em]">{d.name}</h2>
                  <p className="prose-muted text-[17px]">{d.intro}</p>
                  <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {d.services.map((s) => <li key={s.title} className="flex gap-2.5 text-[15px] leading-normal"><Check className="mt-0.5 size-[18px] shrink-0 text-teal" aria-hidden="true" />{s.title}</li>)}
                  </ul>
                  <div className="mt-2 flex flex-wrap items-center gap-5">
                    <Link href={`/departments/${d.slug}`} className="group btn-primary h-[50px]">Explore department <Arrow /></Link>
                    <span className="text-sm text-ink-2">{team.length ? `${team.length} doctor${team.length > 1 ? "s" : ""}` : "Specialist technical team"}</span>
                  </div>
                </Reveal>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="flex flex-wrap items-center justify-between gap-8 rounded-[var(--radius-xl)] bg-surface-2 p-8 md:p-16">
            <div className="flex max-w-[620px] flex-col gap-3.5"><h2 className="h2">Not sure which department you need?</h2><p className="lead text-[17px]">Call our team and we will guide you to the right specialist.</p></div>
            <div className="flex flex-wrap gap-3.5"><a href={`tel:${clinic.phoneTel}`} className="btn-ghost">Call {clinic.phoneDisplay}</a><Link href="/book" className="btn-primary">Book an Appointment</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
