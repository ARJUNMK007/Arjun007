import type { Metadata } from "next";
import { Clock, HeartPulse, MapPin, Phone } from "lucide-react";
import { clinic } from "@/lib/clinic";
import { WhatsAppIcon } from "@/components/icons";
import { PageHero } from "@/components/site/ui";
import { ContactForm } from "@/components/site/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Call ${clinic.phoneDisplay}, message us on WhatsApp or visit us at ${clinic.address}. Emergency department open 24/7.`,
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const t = topic === "corporate" || topic === "packages" || topic === "feedback" ? topic : "general";
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MedicalClinic", name: clinic.name, telephone: clinic.phoneTel,
    address: { "@type": "PostalAddress", streetAddress: clinic.address, addressLocality: "Jeddah", addressCountry: "SA" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero crumbs={[{ label: "Contact Us" }]} title="We’re here to help."
        lead="Call, message us on WhatsApp, or visit us in Aziziyah, Jeddah. For emergencies, our department is open 24/7." />
      <section aria-label="Contact details" className="pt-16 pb-20 md:pb-28">
        <div className="container-x flex flex-col gap-12">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <a href={`tel:${clinic.phoneTel}`} className="card lift flex flex-col gap-3.5 p-7">
              <span className="icon-tile"><Phone className="size-6" aria-hidden="true" /></span>
              <span className="text-sm text-ink-2">Call us</span><span className="text-[22px] font-bold" style={{ fontFamily: "var(--font-heading)" }}>{clinic.phoneDisplay}</span>
            </a>
            <a href={`https://wa.me/${clinic.whatsappIntl}`} target="_blank" rel="noopener noreferrer" className="card lift flex flex-col gap-3.5 p-7">
              <span className="icon-tile bg-green-100 text-green-700"><WhatsAppIcon size={24} /></span>
              <span className="text-sm text-ink-2">WhatsApp</span><span className="text-[22px] font-bold" style={{ fontFamily: "var(--font-heading)" }}>Message us</span>
            </a>
            <div className="card flex flex-col gap-3.5 p-7">
              <span className="icon-tile"><MapPin className="size-6" aria-hidden="true" /></span>
              <span className="text-sm text-ink-2">Visit</span><span className="text-lg leading-snug font-bold" style={{ fontFamily: "var(--font-heading)" }}>{clinic.address}</span>
              <span className="text-sm text-ink-2">Short address: {clinic.shortAddress}</span>
            </div>
            <div className="flex flex-col gap-3.5 rounded-[var(--radius-lg)] bg-teal-dark p-7 text-white">
              <span className="icon-tile bg-white/10 text-teal-light"><HeartPulse className="size-6" aria-hidden="true" /></span>
              <span className="text-sm text-teal-light">Emergency</span><span className="flex items-center gap-2 text-[22px] font-bold" style={{ fontFamily: "var(--font-heading)" }}><Clock className="size-5" aria-hidden="true" /> Open 24/7</span>
            </div>
          </div>
          <div className="grid items-stretch gap-8 lg:grid-cols-2">
            <div className="card p-7 md:p-10"><ContactForm topic={t} /></div>
            <div className="relative min-h-[460px] overflow-hidden rounded-[28px] bg-[#e6f1f3] bg-[linear-gradient(#d6e8eb_2px,transparent_2px),linear-gradient(90deg,#d6e8eb_2px,transparent_2px),linear-gradient(#ddecef_1px,transparent_1px),linear-gradient(90deg,#ddecef_1px,transparent_1px)] bg-[size:160px_160px,160px_160px,32px_32px,32px_32px]">
              <div aria-hidden="true" className="absolute inset-x-0 top-[46%] h-[22px] -rotate-[8deg] bg-white" />
              <div aria-hidden="true" className="absolute inset-y-0 left-[58%] w-4 rotate-6 bg-white" />
              <div className="absolute top-[44%] left-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center" aria-hidden="true">
                <div className="rounded-[14px] bg-teal-dark px-4 py-3 text-sm font-bold whitespace-nowrap text-white shadow-[0_16px_30px_-12px_rgb(20_84_91/0.6)]">{clinic.name}</div>
                <span className="h-[22px] w-[3px] bg-teal-dark" /><span className="size-4 rounded-full bg-teal shadow-[0_0_0_8px_rgb(32_119_128/0.2)]" />
              </div>
              <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white/95 p-5">
                <div><div className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>Al Oudabaa St, Aziziyah</div><div lang="ar" dir="rtl" className="text-left font-[family-name:var(--font-arabic)] text-sm text-ink-2">{clinic.addressAr}</div></div>
                <a href={clinic.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary h-[46px] text-sm">Get directions</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
