import type { Metadata } from "next";
import Link from "next/link";
import { departments } from "@/lib/clinic";
import { DeptIcon } from "@/components/icons";
import { Reveal } from "@/components/motion";
import { PageHero } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Medical Services",
  description: "Every service offered at Ibn Sina Pro Care Clinic, grouped by department.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Medical Services" }]} title="Every service, from first visit to full recovery."
        lead="Explore what each of our departments offers. Not sure where to start? Our team will guide you." />
      <section aria-label="Services by department" className="pt-16 pb-20 md:pb-28">
        <div className="container-x grid items-start gap-12 lg:grid-cols-[300px_minmax(0,1fr)]">
          <nav aria-label="Departments" className="flex flex-col gap-0.5 rounded-[22px] border border-line p-3 lg:sticky lg:top-28">
            {departments.map((d) => (
              <a key={d.slug} href={`#${d.slug}`} className="flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium transition hover:bg-surface-2 hover:text-teal">
                {d.name}<span className="text-[13px] text-slate-400">{d.services.length}</span>
              </a>
            ))}
            <Link href="/book" className="btn-primary mt-3 h-12 text-[15px]">Book an Appointment</Link>
          </nav>
          <div className="flex flex-col gap-[72px]">
            {departments.map((d, i) => (
              <section key={d.slug} id={d.slug} aria-labelledby={`${d.slug}-h`} className="flex scroll-mt-28 flex-col gap-6">
                <div className="flex items-center gap-[18px]">
                  <span className="icon-tile"><DeptIcon icon={d.icon} size={26} strokeWidth={1.6} /></span>
                  <div><div className="text-[13px] font-bold tracking-[0.1em] text-teal">0{i + 1}</div><h2 id={`${d.slug}-h`} className="mt-1.5 text-[28px] leading-tight font-bold"><Link href={`/departments/${d.slug}`} className="hover:text-teal">{d.name}</Link></h2></div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {d.services.map((s, j) => (
                    <Reveal key={s.title} delay={(j % 2) * 0.05}>
                      <div className="flex h-full flex-col gap-2 rounded-[20px] border border-line p-6 transition hover:border-teal-light hover:bg-[#fbfefe]">
                        <h3 className="text-[17px] leading-snug font-bold">{s.title}</h3>
                        <p className="text-[15px] leading-relaxed text-ink-2">{s.description}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
