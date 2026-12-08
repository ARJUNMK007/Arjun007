import Image from "next/image";
import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { clinic, departments } from "@/lib/clinic";
import { WhatsAppIcon } from "@/components/icons";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-teal-deep text-white">
      <div aria-hidden="true" className="absolute -top-56 -right-44 size-[560px] rounded-full border border-teal-light/10" />
      <div aria-hidden="true" className="absolute -top-28 -right-20 size-[360px] rounded-full border border-teal-light/10" />
      <div className="container-x relative pt-20 pb-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex max-w-[340px] flex-col gap-5">
            <Image src="/images/logo-mark-white.png" alt={clinic.name} width={106} height={64} className="h-16 w-auto self-start" />
            <p className="text-[15px] leading-relaxed text-[#c7dfe2]">
              For over four decades, delivering integrated healthcare where quality meets comfort — for the health and safety of your family.
            </p>
            <a href={`https://wa.me/${clinic.whatsappIntl}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2.5 self-start rounded-full bg-white px-[18px] text-sm font-semibold text-teal-dark transition hover:-translate-y-0.5">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
          </div>

          <nav aria-label="Explore" className="flex flex-col gap-3 text-[15px]">
            <h2 className="mb-2 text-[13px] font-bold tracking-[0.14em] uppercase">Explore</h2>
            {[["/about", "About Us"], ["/doctors", "Our Doctors"], ["/services", "Medical Services"], ["/facilities", "Clinic Facilities"], ["/packages", "Health Packages"], ["/gallery", "Gallery"], ["/blog", "Health Articles"], ["/book", "Book an Appointment"]].map(([h, l]) => (
              <Link key={h} href={h} className="text-teal-light transition hover:text-white">{l}</Link>
            ))}
          </nav>

          <nav aria-label="Departments" className="flex flex-col gap-3 text-[15px]">
            <h2 className="mb-2 text-[13px] font-bold tracking-[0.14em] uppercase">Departments</h2>
            {departments.map((d) => (
              <Link key={d.slug} href={`/departments/${d.slug}`} className="text-teal-light transition hover:text-white">{d.name}</Link>
            ))}
          </nav>

          <div className="flex flex-col gap-4 text-[15px] text-[#c7dfe2]">
            <h2 className="mb-2 text-[13px] font-bold tracking-[0.14em] text-white uppercase">Visit us</h2>
            <p className="flex items-start gap-3 leading-relaxed">
              <MapPin className="mt-0.5 size-5 shrink-0 text-teal-light" aria-hidden="true" />
              <span>{clinic.address}<br />Short address: {clinic.shortAddress}</span>
            </p>
            <a href={`tel:${clinic.phoneTel}`} className="flex items-center gap-3 text-[17px] font-semibold tracking-wide text-white">
              <Phone className="size-5 text-teal-light" aria-hidden="true" /> {clinic.phoneDisplay}
            </a>
            <p className="flex items-center gap-3"><Clock className="size-5 text-teal-light" aria-hidden="true" /> Emergency department open 24/7</p>
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Social media">
              {clinic.social.map((s) => (
                <li key={s.label} className="rounded-full border border-white/20 px-3 py-2 text-[13px]">{s.label} · {s.handle}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-16 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-6 text-sm text-[#9fc3c8]">
          <span>© {new Date().getFullYear()} {clinic.name} · <span lang="ar">{clinic.nameAr}</span>. All rights reserved.</span>
          <span className="flex gap-6"><Link href="/contact" className="hover:text-white">Privacy Policy</Link><Link href="/contact" className="hover:text-white">Terms of Use</Link></span>
        </div>
      </div>
    </footer>
  );
}
