import type { Metadata } from "next";
import { PageHero } from "@/components/site/ui";
import { DoctorDirectory } from "@/components/site/DoctorDirectory";
import { getDoctors } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Doctors",
  description: "Meet the 13 physicians and dentists of Ibn Sina Pro Care Clinic in Aziziyah, Jeddah.",
  alternates: { canonical: "/doctors" },
};

export const revalidate = 60;

export default async function DoctorsPage() {
  const doctors = await getDoctors();
  const medical = doctors.filter((d) => d.team === "medical").length;
  return (
    <>
      <PageHero crumbs={[{ label: "Our Doctors" }]} title="Meet our medical & dental team."
        lead="Our physicians and dentists who place the patient at the heart of their care.">
        <dl className="flex gap-8 pt-2">
          <div><dd className="text-[40px] leading-none font-extrabold text-teal-dark" style={{ fontFamily: "var(--font-heading)" }}>{medical}</dd><dt className="mt-1.5 text-sm text-ink-2">Medical team</dt></div>
          <div><dd className="text-[40px] leading-none font-extrabold text-teal-dark" style={{ fontFamily: "var(--font-heading)" }}>{doctors.length - medical}</dd><dt className="mt-1.5 text-sm text-ink-2">Dental team</dt></div>
        </dl>
      </PageHero>
      <section aria-label="Doctor directory" className="pt-12 pb-20 md:pb-28">
        <div className="container-x"><DoctorDirectory doctors={doctors} /></div>
      </section>
    </>
  );
}
