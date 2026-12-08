import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Check, ShieldCheck } from "lucide-react";
import { articles, clinic, hospitalityQuote, stats, values } from "@/lib/clinic";
import { getDepartments, getDoctors, getPackages, getSiteContent } from "@/lib/content";
import { Counter, ImageReveal, Parallax, Reveal } from "@/components/motion";
import { DeptIcon, ValueIcon } from "@/components/icons";
import { Arrow, CtaBand, DoctorCard, SectionHeader } from "@/components/site/ui";
import { ServicesTabs } from "@/components/site/ServicesTabs";
import { GalleryGrid } from "@/components/site/GalleryGrid";
import { PackageCard } from "@/components/site/PackageCard";

export const revalidate = 60;

const FEATURED = ["adel-abdulaty", "mervat-abdulsalam", "muhammed-ali", "maryam-mueez", "rakhshinda-nahid"];

export default async function HomePage() {
  const [content, departments, doctors, packages] = await Promise.all([getSiteContent(), getDepartments(), getDoctors(), getPackages()]);
  const featuredDoctors = FEATURED.map((s) => doctors.find((d) => d.slug === s)).filter((d) => !!d);
  const show = (key: string) => !content.hiddenSections.includes(key);
  const [heroA, heroB] = content.heroHeading.includes(",") ? [content.heroHeading.split(",")[0] + ",", content.heroHeading.split(",").slice(1).join(",").trim()] : [content.heroHeading, ""];
  return (
    <>
      {/* HERO */}
      <section aria-labelledby="hero-h" className="grid-bg relative -mt-[84px] overflow-hidden bg-surface-3 pt-[84px]">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_70%_at_85%_30%,rgb(185_227_232/0.55),transparent_70%),linear-gradient(180deg,transparent_60%,#fff_100%)]" />
        <div className="container-x relative grid items-center gap-14 pt-14 pb-20 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-[72px] lg:pb-24">
          <div className="flex flex-col gap-7">
            <span className="eyebrow animate-fade-up">{clinic.name} · Jeddah</span>
            <h1 id="hero-h" className="animate-fade-up text-[clamp(2.75rem,6vw,5rem)] leading-[1.02] font-extrabold tracking-[-0.04em] [animation-delay:120ms]">
              {heroA}{heroB && <><br /><span className="text-teal">{heroB}</span></>}
            </h1>
            <p className="lead max-w-[520px] animate-fade-up text-[19px] [animation-delay:240ms]">
              {content.heroText}
            </p>
            <div className="flex animate-fade-up flex-wrap gap-3.5 [animation-delay:360ms]">
              <Link href="/book" className="group btn-primary w-full sm:w-auto">Book an Appointment <Arrow /></Link>
              <Link href="/departments" className="btn-ghost w-full sm:w-auto">Explore Our Departments</Link>
            </div>
            <div className="mt-4 flex animate-fade-up flex-wrap items-center gap-7 border-t border-line pt-7 [animation-delay:420ms]">
              <div className="flex items-center">
                {featuredDoctors.slice(0, 4).map((d, i) => (
                  <Image key={d.slug} src={d.image} alt="" width={44} height={44}
                    className={`size-11 rounded-full border-[3px] border-white bg-teal-tint object-cover object-top ${i ? "-ml-3" : ""}`} />
                ))}
                <span className="ml-3.5 text-sm leading-snug text-ink-2"><strong className="block text-[15px] text-ink">13 physicians &amp; dentists</strong>across 8 departments</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-ink-2">
                <span className="flex size-11 items-center justify-center rounded-full bg-teal-tint text-teal"><ShieldCheck className="size-[22px]" aria-hidden="true" /></span>
                <span><strong className="block text-[15px] text-ink">Over four decades</strong>of trusted family care</span>
              </div>
            </div>
          </div>

          <div className="relative min-h-[520px] lg:min-h-[600px]">
            <div aria-hidden="true" className="absolute -top-8 -right-10 size-[520px] rounded-full border border-teal-light" />
            <div aria-hidden="true" className="absolute right-14 -bottom-10 size-56 rounded-full bg-teal-light/45 blur-[40px]" />
            <ImageReveal className="relative ml-auto h-[540px] w-full max-w-[500px] overflow-hidden rounded-[260px_260px_36px_36px] bg-[#e3f0f2] shadow-[0_50px_90px_-50px_rgb(20_84_91/0.55)] lg:h-[620px]">
              <Parallax amount={8} className="absolute -inset-y-8 inset-x-0">
                <Image src="/images/doctor-hero.jpg" alt="Physician in a white coat with a stethoscope" fill priority sizes="(min-width:1024px) 500px, 90vw" className="object-cover object-[center_30%]" />
              </Parallax>
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-55% to-teal-dark/35" />
            </ImageReveal>
            <div className="absolute bottom-14 left-0 w-[290px] animate-float rounded-3xl border border-line bg-white/95 p-5 shadow-float backdrop-blur">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-teal text-white"><CalendarDays className="size-5" aria-hidden="true" /></span>
                <div><div className="text-[15px] font-bold" style={{ fontFamily: "var(--font-heading)" }}>Book your visit</div><div className="mt-0.5 text-[13px] text-ink-2">Confirmed by our team</div></div>
              </div>
              <ol className="flex flex-col gap-2.5 text-[13px]">
                {["Choose department & doctor", "Pick a preferred date & time", "Get WhatsApp confirmation"].map((t, i) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <span className="flex size-[22px] items-center justify-center rounded-full bg-teal-tint text-[11px] font-bold text-teal">{i + 1}</span>{t}
                  </li>
                ))}
              </ol>
            </div>
            <div className="absolute top-16 right-0 flex animate-float items-center gap-3 rounded-full border border-line bg-white px-[18px] py-3.5 shadow-[0_20px_40px_-24px_rgb(23_43_58/0.35)] [animation-delay:1.5s]">
              <span className="size-2.5 rounded-full bg-green-600 shadow-[0_0_0_5px_rgb(22_163_74/0.15)]" aria-hidden="true" />
              <span className="text-sm"><strong>24/7</strong> <span className="text-ink-2">Emergency readiness</span></span>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST */}
      {show("trust") && <section aria-label="At a glance">
        <div className="container-x pt-2 pb-6">
          <dl className="grid rounded-[28px] border border-line bg-white shadow-soft sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="flex flex-col gap-2.5 border-line p-8 not-last:border-b sm:p-9 lg:not-last:border-r lg:not-last:border-b-0">
                <dt className="order-2 text-base font-semibold" style={{ fontFamily: "var(--font-heading)" }}>{s.label}</dt>
                <dd className="order-1 text-[52px] leading-none font-extrabold tracking-[-0.03em] text-teal-dark" style={{ fontFamily: "var(--font-heading)" }}>
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dd className="order-3 text-sm leading-relaxed text-ink-2">{s.note}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>}

      {/* ABOUT */}
      {show("about") && <section aria-labelledby="about-h" className="section">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <ImageReveal className="zoom relative h-[420px] rounded-[32px] bg-[#e3f0f2] md:h-[560px]">
              <Image src="/images/team-corridor.jpg" alt="Ibn Sina Pro Care medical team in a clinic corridor" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
            </ImageReveal>
            <div className="absolute -right-6 -bottom-8 hidden max-w-[300px] rounded-3xl bg-teal-dark p-7 text-white shadow-[0_30px_60px_-30px_rgb(20_84_91/0.7)] md:block">
              <div className="text-xs font-bold tracking-[0.16em] text-teal-light uppercase">Our Vision</div>
              <p className="mt-3 text-xl leading-snug font-semibold" style={{ fontFamily: "var(--font-heading)" }}>{clinic.vision}</p>
            </div>
          </div>
          <Reveal className="flex flex-col gap-6">
            <span className="eyebrow">About the clinic</span>
            <h2 id="about-h" className="h2">Four decades of integrated care, where quality meets comfort.</h2>
            <p className="lead">{clinic.intro}</p>
            <p className="prose-muted">{clinic.intro2}</p>
            <ul className="mt-2 grid gap-4 sm:grid-cols-2">
              {["Streamlined procedures", "Exceptional patient experience", "Physical & emotional care", "Lasting family relationships"].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[15px]"><Check className="mt-0.5 size-[22px] shrink-0 text-teal" aria-hidden="true" />{t}</li>
              ))}
            </ul>
            <Link href="/about" className="group btn-ghost mt-2 self-start">Learn More About Us <Arrow /></Link>
          </Reveal>
        </div>
      </section>}

      {/* DEPARTMENTS */}
      {show("departments") && <section aria-labelledby="dep-h" className="section bg-surface-2">
        <div className="container-x">
          <SectionHeader eyebrow="Medical departments" id="dep-h" title="Eight specialities under one roof, working as one team."
            action={<Link href="/departments" className="btn-ghost">View all departments</Link>} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((d, i) => (
              <Reveal key={d.slug} delay={(i % 4) * 0.06}>
                <Link href={`/departments/${d.slug}`}
                  className="group flex h-full min-h-[290px] flex-col gap-[18px] rounded-3xl border border-line-teal bg-white/60 p-7 transition duration-300 hover:-translate-y-1 hover:border-teal-light hover:bg-white hover:shadow-soft">
                  <div className="flex items-start justify-between">
                    <span className="flex size-14 items-center justify-center rounded-2xl border border-line-teal bg-white text-teal"><DeptIcon icon={d.icon} size={26} strokeWidth={1.6} /></span>
                    <span className="text-[13px] font-semibold text-[#9ab5ba]">0{i + 1}</span>
                  </div>
                  <h3 className="text-xl leading-snug font-bold tracking-[-0.01em]">{d.name}</h3>
                  <p className="grow text-[15px] leading-relaxed text-ink-2">{d.tagline}</p>
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-teal transition-[gap] group-hover:gap-3">Explore department <Arrow className="size-4" /></span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>}

      {/* DOCTORS */}
      {show("doctors") && <section aria-labelledby="doc-h" className="section">
        <div className="container-x">
          <SectionHeader eyebrow="Our doctors" id="doc-h" title="Specialists who place you at the heart of their care."
            action={<Link href="/doctors" className="btn-ghost">Meet all 13 doctors</Link>} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {featuredDoctors.map((d, i) => <Reveal key={d.slug} delay={i * 0.06}><DoctorCard d={d} /></Reveal>)}
          </div>
        </div>
      </section>}

      {/* SERVICES */}
      {show("services") && <section aria-labelledby="svc-h" className="section relative overflow-hidden bg-teal-dark text-white">
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-[size:56px_56px]" />
        <div className="container-x relative">
          <SectionHeader light eyebrow="Medical services" id="svc-h" title="From prompt emergency care to lifelong follow-up." />
          <ServicesTabs />
        </div>
      </section>}

      {/* FACILITIES */}
      {show("facilities") && <section aria-labelledby="fac-h" className="section">
        <div className="container-x">
          <SectionHeader eyebrow="Clinic facilities" id="fac-h" title="Diagnostics integrated with care — so results reach your doctor fast."
            action={<Link href="/facilities" className="btn-ghost">Tour our facilities</Link>} />
          <div className="grid gap-5 md:auto-rows-[150px] md:grid-cols-12">
            <figure className="zoom relative h-[420px] rounded-[28px] bg-[#ddebee] md:col-span-7 md:row-span-4 md:h-auto">
              <Image src="/images/radiology.jpg" alt="Radiologist reviewing digital X-ray images" fill sizes="(min-width:768px) 60vw, 100vw" className="object-cover" />
              <figcaption className="absolute inset-x-4 bottom-4 rounded-[20px] bg-white/95 p-6 backdrop-blur md:inset-x-6 md:bottom-6">
                <div className="text-[19px] font-bold" style={{ fontFamily: "var(--font-heading)" }}>Advanced Radiology &amp; Imaging</div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">Digital X-ray, ultrasound and CT imaging, designed to minimise radiation exposure while keeping diagnostic precision.</p>
              </figcaption>
            </figure>
            <figure className="zoom relative h-[260px] rounded-[28px] bg-[#ddebee] md:col-span-5 md:row-span-2 md:h-auto">
              <Image src="/images/lab.jpg" alt="Laboratory technician handling blood samples" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-white px-4 py-2.5 text-sm font-semibold">Automated laboratory</figcaption>
            </figure>
            <div className="flex flex-col justify-center gap-[18px] rounded-[28px] bg-surface-2 p-8 md:col-span-5 md:row-span-2">
              {[["24/7", "Emergency department with fully equipped medical and nursing teams."], ["Stat", "Emergency directly linked with the stat lab and radiology for rapid results."], ["Efada", "Residency screening results submitted digitally to Absher / Muqeem."]].map(([k, v]) => (
                <div key={k} className="flex items-start gap-3.5"><span className="w-12 shrink-0 text-[15px] font-extrabold text-teal">{k}</span><span className="text-[15px] leading-relaxed">{v}</span></div>
              ))}
            </div>
          </div>
        </div>
      </section>}

      {/* PACKAGES */}
      {show("packages") && <section aria-labelledby="pk-h" className="section bg-surface-2">
        <div className="container-x">
          <div className="mx-auto mb-14 flex max-w-[700px] flex-col items-center gap-4 text-center">
            <span className="eyebrow">Health packages</span>
            <h2 id="pk-h" className="h2">Preventive checkups and screenings, made simple.</h2>
            <p className="lead text-[17px]">Package contents and prices are confirmed by our team when you book.</p>
          </div>
          <div className="grid items-stretch gap-6 md:grid-cols-3">
            {packages.map((p, i) => <Reveal key={p.slug} delay={i * 0.08} className="h-full"><PackageCard p={p} /></Reveal>)}
          </div>
        </div>
      </section>}

      {/* WHY CHOOSE US */}
      {show("values") && <section aria-labelledby="why-h" className="section">
        <div className="container-x grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-6 lg:sticky lg:top-32">
            <span className="eyebrow">Why choose us</span>
            <h2 id="why-h" className="h2">Six values that shape every visit.</h2>
            <p className="lead">Our goal: {clinic.goal.charAt(0).toLowerCase() + clinic.goal.slice(1)}</p>
            <blockquote className="mt-2 rounded-3xl border border-line-teal bg-surface-2 px-8 py-7">
              <p className="text-[19px] leading-normal font-semibold text-teal-dark" style={{ fontFamily: "var(--font-heading)" }}>“{hospitalityQuote}”</p>
              <footer className="mt-3 text-sm text-ink-2">— On Hospitality, our first value</footer>
            </blockquote>
          </div>
          <ol className="grid border-t border-line sm:grid-cols-2">
            {values.map((v, i) => (
              <Reveal as="li" key={v.key} delay={i * 0.05} className="flex flex-col gap-3.5 border-b border-line py-8 pr-6">
                <span className="flex size-[52px] items-center justify-center rounded-full border border-teal-light text-teal"><ValueIcon icon={v.icon} size={24} strokeWidth={1.6} /></span>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="text-[22px] leading-tight font-bold">{v.en}</h3>
                  <span lang="ar" className="font-[family-name:var(--font-arabic)] text-[17px] font-medium text-teal">{v.ar}</span>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>}

      {/* GALLERY */}
      {show("gallery") && <section aria-labelledby="gal-h" className="section bg-surface-2">
        <div className="container-x">
          <SectionHeader eyebrow="Gallery" id="gal-h" title="Inside Ibn Sina Pro Care." className="!mb-8"
            action={<Link href="/gallery" className="btn-ghost">Open gallery</Link>} />
          <GalleryGrid limit={6} />
        </div>
      </section>}

      {/* ARTICLES */}
      {show("articles") && <section aria-labelledby="art-h" className="section">
        <div className="container-x">
          <SectionHeader eyebrow="Health articles" id="art-h" title="Guidance from our specialists." action={<Link href="/blog" className="btn-ghost">Read the journal</Link>} />
          <div className="grid gap-8 md:grid-cols-3">
            {articles.slice(1, 4).map((a) => (
              <Link key={a.slug} href="/blog" className="group flex flex-col gap-[18px]">
                <div className="zoom relative h-60 rounded-3xl bg-[#ddebee]"><Image src={a.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" /></div>
                <div className="flex items-center gap-2.5 text-[13px] text-ink-2"><span className="font-semibold text-teal">{a.category}</span><span aria-hidden="true">·</span><span>Draft</span></div>
                <h3 className="text-[21px] leading-snug font-bold transition group-hover:text-teal">{a.title}</h3>
                <span className="text-[15px] font-semibold text-teal">Read more →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>}

      {show("cta") && <CtaBand />}
    </>
  );
}
