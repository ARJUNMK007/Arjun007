import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { clinic, hospitalityQuote, values } from "@/lib/clinic";
import { ImageReveal, Reveal } from "@/components/motion";
import { ValueIcon } from "@/components/icons";
import { PageHero } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "About Us",
  description: "Four decades of integrated healthcare in Aziziyah, Jeddah. Our story, vision, goal and values.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "About Us" }]} title="A medical complex built on four decades of trust."
        lead="Integrated healthcare where quality meets comfort — delivered by physicians who care for the whole person, and the whole family." />

      <section aria-labelledby="story-h" className="section">
        <div className="container-x grid items-start gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-6 lg:sticky lg:top-28">
            <span className="eyebrow">Our story</span>
            <h2 id="story-h" className="h2">Our clients’ first and trusted choice for healthcare.</h2>
            <ImageReveal className="zoom relative mt-3 h-[380px] rounded-[28px] bg-[#e3f0f2]">
              <Image src="/images/team-corridor.jpg" alt="Ibn Sina Pro Care medical team" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
            </ImageReveal>
          </div>
          <Reveal className="flex flex-col gap-7 lg:pt-2">
            <p className="text-2xl leading-relaxed font-medium tracking-[-0.01em]" style={{ fontFamily: "var(--font-heading)" }}>{clinic.intro}</p>
            <p className="prose-muted text-[17px]">{clinic.intro2}</p>
            <p className="prose-muted text-[17px]">{clinic.intro3}</p>
            <p lang="ar" dir="rtl" className="rounded-3xl bg-surface-2 px-8 py-7 font-[family-name:var(--font-arabic)] text-[17px] leading-[2] text-teal-dark">{clinic.introAr}</p>
            <dl className="mt-2 grid grid-cols-3 gap-4">
              {[["40+", "years of care"], ["13", "physicians & dentists"], ["8", "departments"]].map(([v, l]) => (
                <div key={l} className="rounded-[20px] border border-line p-6">
                  <dd className="text-[38px] leading-none font-extrabold text-teal-dark" style={{ fontFamily: "var(--font-heading)" }}>{v}</dd>
                  <dt className="mt-2.5 text-sm text-ink-2">{l}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section aria-label="Vision and goal" className="section bg-surface-2">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[
            { label: "Our vision · رؤيتنا", text: clinic.vision, img: "/images/vision-lungs.jpg" },
            { label: "Our goal · هدفنا", text: clinic.goal, img: "/images/goal-hand.jpg" },
          ].map((c, i) => (
            <Reveal key={c.label} delay={i * 0.1}>
              <article className="relative flex min-h-[480px] items-end overflow-hidden rounded-[32px] bg-teal-deep">
                <Image src={c.img} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover opacity-55" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-20% to-teal-deep/95 to-85%" />
                <div className="relative flex flex-col gap-4 p-9 text-white md:p-11">
                  <span className="eyebrow text-teal-light">{c.label}</span>
                  <h2 className="text-[28px] leading-tight font-bold tracking-[-0.02em] md:text-[32px]">{c.text}</h2>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section aria-labelledby="val-h" className="section">
        <div className="container-x">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div className="flex max-w-[560px] flex-col gap-4"><span className="eyebrow">Our values · قيمنا</span><h2 id="val-h" className="h2">What we stand for, in every room and every visit.</h2></div>
            <p className="lead max-w-[420px] text-[17px]">{hospitalityQuote}</p>
          </div>
          <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-6">
            {values.map((v, i) => (
              <Reveal as="li" key={v.key} delay={i * 0.05} className="flex flex-col gap-[18px] border-b border-line py-9 pr-6">
                <span className="text-[13px] font-semibold text-[#9ab5ba]">0{i + 1}</span>
                <span className="flex size-14 items-center justify-center rounded-full border border-teal-light text-teal"><ValueIcon icon={v.icon} size={24} strokeWidth={1.6} /></span>
                <h3 className="text-[22px] font-bold">{v.en}</h3>
                <span lang="ar" className="font-[family-name:var(--font-arabic)] text-lg font-medium text-teal">{v.ar}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="sus-h" className="pb-20 md:pb-28">
        <div className="container-x">
          <div className="grid items-center gap-14 rounded-[var(--radius-xl)] bg-surface-2 p-8 md:p-[72px] lg:grid-cols-2">
            <div className="flex flex-col gap-5">
              <span className="eyebrow">Sustainable care · العناية المستدامة</span>
              <h2 id="sus-h" className="h2">Beyond symptoms — toward lasting health.</h2>
              {clinic.sustainable.map((p) => <p key={p.slice(0, 20)} className="prose-muted text-[17px]">{p}</p>)}
            </div>
            <ol className="flex flex-col gap-4">
              {[["Personalized care", "Every patient’s dignity and unique needs, honored."], ["Effective treatment", "Beyond symptom relief, to sustainable outcomes."], ["Lasting partnership", "Trust, reliability and continuous support for families."]].map(([t, d], i) => (
                <li key={t} className="flex items-start gap-[18px] rounded-[20px] bg-white p-6">
                  <span className="text-[28px] leading-none font-extrabold text-teal" style={{ fontFamily: "var(--font-heading)" }}>0{i + 1}</span>
                  <div><h3 className="text-lg font-bold">{t}</h3><p className="mt-1 text-[15px] text-ink-2">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-8 border-t border-line pt-14">
            <h2 className="h2 max-w-[640px]">Meet the specialists behind our care.</h2>
            <div className="flex flex-wrap gap-3.5"><Link href="/doctors" className="btn-ghost">Our doctors</Link><Link href="/book" className="btn-primary">Book an Appointment</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
