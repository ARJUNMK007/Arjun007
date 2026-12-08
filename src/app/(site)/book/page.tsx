import type { Metadata } from "next";
import { getDoctor, getDepartment } from "@/lib/clinic";
import { BookingForm } from "@/components/site/BookingForm";
import { Breadcrumbs } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Request an appointment at Ibn Sina Pro Care Clinic, Jeddah. Our team confirms by WhatsApp.",
  alternates: { canonical: "/book" },
};

const PACKAGE_DEPT: Record<string, string> = {
  "preventive-checkup": "internal-medicine",
  "residency-individual": "residency-medical-test",
  "residency-corporate": "residency-medical-test",
};

export default async function BookPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const doc = sp.doctor ? getDoctor(sp.doctor) : undefined;
  const dept = doc?.department ?? (sp.department && getDepartment(sp.department) ? sp.department : sp.package ? PACKAGE_DEPT[sp.package] : undefined);

  return (
    <div className="bg-surface-3">
      <section aria-labelledby="bk-h" className="pt-14 pb-20 md:pb-28">
        <div className="container-x">
          <div className="mb-6"><Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Book an Appointment" }]} /></div>
          <div className="mb-10 flex max-w-[720px] flex-col gap-3.5">
            <h1 id="bk-h" className="h1 text-[clamp(2.25rem,4.2vw,3.5rem)]">Book an appointment</h1>
            <p className="lead text-[17px]">Request your preferred time. Our team reviews every request and confirms by WhatsApp.</p>
          </div>
          <BookingForm defaults={{ department: dept ?? "", doctor: doc?.slug ?? "" }} />
        </div>
      </section>
    </div>
  );
}
