import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import clsx from "clsx";
import { clinic, type Doctor, getDepartment } from "@/lib/clinic";

export function Arrow({ className }: { className?: string }) {
  return <ArrowRight aria-hidden="true" className={clsx("size-[18px] transition-transform group-hover:translate-x-1 rtl:-scale-x-100", className)} />;
}

export function Breadcrumbs({ items, light }: { items: { href?: string; label: string }[]; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={clsx("flex flex-wrap gap-2 text-sm", light ? "text-[#9fc3c8]" : "text-ink-2")}>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.href ? (
              <Link href={it.href} className="transition hover:text-teal">{it.label}</Link>
            ) : (
              <span aria-current="page" className={light ? "text-white" : "text-ink"}>{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  crumbs, title, lead, children, center,
}: { crumbs: { href?: string; label: string }[]; title: React.ReactNode; lead?: React.ReactNode; children?: React.ReactNode; center?: boolean }) {
  return (
    <section className="page-hero grid-bg -mt-[84px] pt-[84px]">
      <div className={clsx("container-x relative z-10 flex flex-col gap-6 pt-14 pb-16 md:pt-[72px] md:pb-20", center && "items-center text-center")}>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, ...crumbs]} />
        <h1 className="h1 max-w-[880px] animate-fade-up">{title}</h1>
        {lead && <p className="lead max-w-[640px] animate-fade-up [animation-delay:120ms]">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHeader({
  eyebrow, title, id, action, className, light,
}: { eyebrow: string; title: React.ReactNode; id?: string; action?: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <div className={clsx("mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-14", className)}>
      <div className="flex max-w-[680px] flex-col gap-4">
        <span className={clsx("eyebrow", light && "text-teal-light")}>{eyebrow}</span>
        <h2 id={id} className={clsx("h2", light && "text-white")}>{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function DoctorCard({ d, priority }: { d: Doctor; priority?: boolean }) {
  const dept = getDepartment(d.department);
  return (
    <article className="group card lift flex flex-col overflow-hidden">
      <div className="relative h-[280px] overflow-hidden bg-gradient-to-b from-[#eaf5f7] to-[#d6ecef]">
        <Image src={d.image} alt={`Portrait of ${d.name}`} fill sizes="(min-width:1024px) 280px, 50vw" priority={priority}
          className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]" />
        <span className="absolute top-4 left-4 rounded-full bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-teal-dark">{d.nationality}</span>
      </div>
      <div className="flex grow flex-col gap-1.5 p-5 pb-6">
        {dept && <span className="chip self-start">{dept.short}</span>}
        <h3 className="mt-2.5 text-[19px] leading-snug font-bold">{d.name}</h3>
        <p lang="ar" dir="rtl" className="text-left font-[family-name:var(--font-arabic)] text-[15px] text-ink-2">{d.nameAr}</p>
        <p className="mt-1 text-[15px] font-semibold text-teal">{d.role}</p>
        <div className="mt-auto flex gap-2 pt-5">
          <Link href={`/doctors/${d.slug}`} className="flex h-11 flex-1 items-center justify-center rounded-xl border border-[#d5e3e6] text-sm font-semibold text-teal-dark transition hover:border-teal">View Profile</Link>
          <Link href={`/book?doctor=${d.slug}`} className="flex h-11 flex-1 items-center justify-center rounded-xl bg-teal text-sm font-semibold text-white transition hover:bg-teal-dark">Book</Link>
        </div>
      </div>
    </article>
  );
}

export function CtaBand({ title = "Your Health Deserves the Best Care.", text = "Connect with our healthcare team and schedule your appointment today." }: { title?: string; text?: string }) {
  return (
    <section aria-labelledby="cta-h" className="pb-20 md:pb-28">
      <div className="container-x">
        <div className="relative flex flex-wrap items-center justify-between gap-10 overflow-hidden rounded-[var(--radius-xl)] bg-teal px-7 py-16 text-white md:px-16 md:py-[88px]">
          <Image src="/images/corridor.jpg" alt="" fill sizes="100vw" className="object-cover opacity-20 mix-blend-luminosity" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(100deg,#14545B_0%,rgb(32_119_128/0.85)_55%,rgb(32_119_128/0.4)_100%)]" />
          <div className="relative flex max-w-[640px] flex-col gap-4">
            <h2 id="cta-h" className="text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">{title}</h2>
            <p className="text-lg leading-relaxed text-[#d8eff2] md:text-[19px]">{text}</p>
          </div>
          <div className="relative flex w-full flex-wrap gap-3.5 sm:w-auto">
            <Link href="/book" className="group btn-white w-full sm:w-auto">Book an Appointment <Arrow /></Link>
            <a href={`tel:${clinic.phoneTel}`} className="btn-outline-light w-full sm:w-auto">Call {clinic.phoneDisplay}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Placeholder({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx("rounded-2xl border border-dashed border-[#c9dce0] bg-[#fbfdfd] p-6 text-ink-2", className)}>{children}</div>;
}
