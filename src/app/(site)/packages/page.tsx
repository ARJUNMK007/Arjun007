import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import { clinic } from "@/lib/clinic";
import { getPackages } from "@/lib/content";
import { Reveal } from "@/components/motion";
import { PageHero } from "@/components/site/ui";
import { PackageCard } from "@/components/site/PackageCard";

export const metadata: Metadata = {
  title: "Health Packages",
  description: "Preventive health checkups and MOH-compliant residency medical tests for individuals and companies.",
  alternates: { canonical: "/packages" },
};

const ROWS: [string, string, string, string][] = [
  ["Physician consultation / clinical evaluation", "✓", "✓", "✓"],
  ["Comprehensive blood tests", "✓", "✓", "✓"],
  ["Viral & tropical disease screening", "As advised", "✓", "✓"],
  ["Chest X-ray", "As advised", "✓", "✓"],
  ["Hormonal & endocrine testing", "As advised", "—", "—"],
  ["Efada submission (Absher / Muqeem)", "—", "✓", "✓"],
];

export const revalidate = 60;

export default async function PackagesPage() {
  const packages = await getPackages();
  return (
    <>
      <PageHero center crumbs={[{ label: "Health Packages" }]} title="Preventive care, thoughtfully packaged."
        lead="Screenings for early detection and residency medical tests for individuals and companies.">
        <p role="note" className="flex items-center gap-3 rounded-full border border-line bg-white px-[18px] py-3 text-sm text-slate-600">
          <Info className="size-[18px] text-teal" aria-hidden="true" /> Package contents and prices are confirmed by the clinic at booking.
        </p>
      </PageHero>

      <section aria-label="Packages" className="section">
        <div className="container-x grid items-stretch gap-6 md:grid-cols-3">
          {packages.map((p, i) => <Reveal key={p.slug} delay={i * 0.08} className="h-full"><PackageCard p={p} /></Reveal>)}
        </div>
      </section>

      <section aria-labelledby="cmp-h" className="section bg-surface-2">
        <div className="container-x">
          <div className="mb-10 flex flex-col gap-4"><span className="eyebrow">Compare</span><h2 id="cmp-h" className="h2">What each package covers</h2></div>
          <div className="overflow-x-auto rounded-3xl border border-line bg-white">
            <table className="w-full min-w-[720px] border-collapse text-[15px]">
              <caption className="sr-only">Package comparison</caption>
              <thead>
                <tr className="bg-[#f8fbfc] text-left text-[13px] font-bold tracking-[0.06em] text-ink-2 uppercase">
                  <th scope="col" className="px-5 py-[18px]">Included</th>
                  {packages.map((p) => <th key={p.slug} scope="col" className="px-5 py-[18px] text-center">{p.title}</th>)}
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([label, ...cells]) => (
                  <tr key={label} className="border-t border-[#eef2f6]">
                    <th scope="row" className="px-5 py-[18px] text-left font-normal">{label}</th>
                    {cells.map((c, i) => <td key={i} className={`px-5 py-[18px] text-center ${c === "✓" ? "font-semibold text-teal" : "text-slate-400"}`}>{c === "✓" ? <><span aria-hidden="true">✓</span><span className="sr-only">Included</span></> : c}</td>)}
                  </tr>
                ))}
                <tr className="border-t border-[#eef2f6]"><th scope="row" className="px-5 py-[18px] text-left font-normal">Price</th>{packages.map((p) => <td key={p.slug} className="px-5 py-[18px] text-center text-slate-400">{p.price ? `SAR ${p.price}` : "To be confirmed"}</td>)}</tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-ink-2">Inclusions reflect services described in the clinic profile; final package contents are set by the clinic.</p>
        </div>
      </section>

      <section aria-labelledby="corp-h" className="section">
        <div className="container-x">
          <div className="flex flex-wrap items-center justify-between gap-8 rounded-[var(--radius-xl)] bg-teal-dark p-8 text-white md:p-16">
            <div className="flex max-w-[620px] flex-col gap-3.5"><h2 id="corp-h" className="text-[clamp(1.9rem,3.4vw,2.75rem)] leading-tight font-extrabold tracking-[-0.02em]">Screening a team?</h2><p className="text-lg leading-relaxed text-[#d8eff2]">We offer an expedited, dedicated workflow for corporate clients, with strict data confidentiality.</p></div>
            <div className="flex flex-wrap gap-3.5"><Link href="/contact?topic=corporate" className="btn-white">Corporate enquiry</Link><a href={`https://wa.me/${clinic.whatsappIntl}`} target="_blank" rel="noopener noreferrer" className="btn-outline-light">WhatsApp us</a></div>
          </div>
        </div>
      </section>
    </>
  );
}
