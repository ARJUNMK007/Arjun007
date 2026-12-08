import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { clinic, values } from "@/lib/clinic";
import { getDepartments, getSiteContent } from "@/lib/content";
import { ImageReveal, Reveal } from "@/components/motion";
import { ValueIcon } from "@/components/icons";
import { Arrow } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "الرئيسية",
  description: "مجمع ابن سينا بروكير الطبي في جدة – رعاية صحية متكاملة منذ أربعة عقود.",
  alternates: { canonical: "/ar", languages: { en: "/" } },
  openGraph: { locale: "ar_SA" },
};

export const revalidate = 60;

export default async function ArabicHome() {
  const [content, departments] = await Promise.all([getSiteContent(), getDepartments()]);
  const [h1, h2] = content.heroHeadingAr.split("،");
  return (
    <div dir="rtl" lang="ar" className="font-[family-name:var(--font-arabic)]">
      <section aria-labelledby="ar-h" className="grid-bg relative -mt-[84px] overflow-hidden bg-surface-3 pt-[84px]">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_70%_at_15%_30%,rgb(185_227_232/0.55),transparent_70%),linear-gradient(180deg,transparent_60%,#fff_100%)]" />
        <div className="container-x relative grid items-center gap-14 pt-14 pb-20 lg:grid-cols-[1.05fr_1fr] lg:pt-[72px] lg:pb-24">
          <div className="flex flex-col gap-7">
            <span className="eyebrow animate-fade-up">{clinic.nameAr} · جدة</span>
            <h1 id="ar-h" className="animate-fade-up text-[clamp(2.9rem,6vw,5.25rem)] leading-[1.15] font-bold">
              {h1}{h2 !== undefined && "،"}<br /><span className="text-teal">{h2 ?? ""}</span>
            </h1>
            <p className="lead max-w-[520px] animate-fade-up text-xl leading-[1.9] [animation-delay:120ms]">{content.heroTextAr}</p>
            <div className="flex flex-wrap gap-3.5">
              <Link href="/book" className="group btn-primary w-full sm:w-auto">احجز موعدك <Arrow /></Link>
              <Link href="/departments" className="btn-ghost w-full sm:w-auto">استكشف أقسامنا</Link>
            </div>
            <div className="mt-4 flex flex-wrap gap-8 border-t border-line pt-7 text-[15px] text-ink-2">
              <span><strong className="block text-[17px] text-ink">على مدار أربعة عقود</strong>من الثقة والرعاية العائلية</span>
              <span><strong className="block text-[17px] text-ink">١٣ طبيباً وطبيب أسنان</strong>في ٨ أقسام وخدمات</span>
            </div>
          </div>
          <div className="relative min-h-[520px]">
            <div aria-hidden="true" className="absolute -top-8 -left-10 size-[500px] rounded-full border border-teal-light" />
            <ImageReveal className="relative mr-auto h-[560px] w-full max-w-[480px] overflow-hidden rounded-[250px_250px_36px_36px] bg-[#e3f0f2] shadow-[0_50px_90px_-50px_rgb(20_84_91/0.55)]">
              <Image src="/images/doctor-hero.jpg" alt="طبيب بالمعطف الأبيض" fill priority sizes="480px" className="-scale-x-100 object-cover object-[center_30%]" />
            </ImageReveal>
            <div className="absolute right-0 bottom-14 flex items-center gap-3 rounded-[20px] border border-line bg-white px-5 py-4 shadow-[0_20px_40px_-24px_rgb(23_43_58/0.35)]">
              <span className="size-2.5 rounded-full bg-green-600 shadow-[0_0_0_5px_rgb(22_163_74/0.15)]" aria-hidden="true" />
              <span className="text-[15px]"><strong>٢٤/٧</strong> <span className="text-ink-2">جاهزية قسم الطوارئ</span></span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="لمحة سريعة">
        <div className="container-x pt-2 pb-6">
          <dl className="grid rounded-[28px] border border-line shadow-soft sm:grid-cols-2 lg:grid-cols-4">
            {[["+40", "عاماً من الرعاية الصحية"], ["13", "طبيباً وطبيب أسنان"], ["8", "أقسام وخدمات طبية"], ["24/7", "جاهزية الطوارئ"]].map(([v, l]) => (
              <div key={l} className="flex flex-col gap-3 border-line p-9 not-last:border-b lg:not-last:border-b-0 lg:not-last:border-l">
                <dd className="order-1 font-[family-name:var(--font-heading)] text-[50px] leading-none font-extrabold text-teal-dark" dir="ltr" style={{ textAlign: "right" }}>{v}</dd>
                <dt className="order-2 text-[17px] font-semibold">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="ar-about" className="section">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2">
          <div className="zoom relative h-[420px] rounded-[32px] bg-[#e3f0f2] md:h-[540px]"><Image src="/images/team-corridor.jpg" alt="الفريق الطبي" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" /></div>
          <Reveal className="flex flex-col gap-6">
            <span className="eyebrow">من نحن</span>
            <h2 id="ar-about" className="h2 leading-[1.35]">أربعة عقود من الرعاية المتكاملة، حيث تلتقي الجودة بالراحة.</h2>
            <p className="lead leading-[1.95]">{clinic.introAr}</p>
            <p className="prose-muted leading-[1.95]">نسعى دائماً لتحقيق أفضل النتائج العلاجية من خلال فريق من كبار الأطباء والمتخصصين الذين يضعون المريض في قلب اهتمامهم، مراعين احتياجاته الجسدية والنفسية بكل دقة.</p>
            <div className="rounded-[20px] bg-teal-dark px-7 py-6 text-white"><div className="text-[13px] font-semibold text-teal-light">رؤيتنا</div><p className="mt-2 text-xl leading-relaxed font-semibold">{clinic.visionAr}</p></div>
            <Link href="/about" className="btn-ghost self-start">اعرف المزيد عنا</Link>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="ar-dep" className="section bg-surface-2">
        <div className="container-x">
          <div className="mb-12 flex max-w-[640px] flex-col gap-4"><span className="eyebrow">الأقسام الطبية</span><h2 id="ar-dep" className="h2 leading-[1.35]">ثمانية تخصصات تحت سقف واحد.</h2></div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((d, i) => (
              <Link key={d.slug} href={`/departments/${d.slug}`} className="card lift flex min-h-[220px] flex-col gap-3.5 bg-white/70 p-7">
                <span className="font-[family-name:var(--font-heading)] text-sm font-semibold text-[#9ab5ba]">0{i + 1}</span>
                <h3 className="text-[21px] leading-snug font-bold">{d.nameAr}</h3>
                <p className="grow text-[15px] leading-[1.8] text-ink-2">{d.taglineAr}</p>
                <span className="text-[15px] font-semibold text-teal">استكشف القسم ←</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="ar-val" className="section">
        <div className="container-x grid items-start gap-14 lg:grid-cols-2">
          <div className="flex flex-col gap-5"><span className="eyebrow">قيمنا</span><h2 id="ar-val" className="h2 leading-[1.35]">ست قيم تصنع كل زيارة.</h2><p className="lead leading-[1.9]">هدفنا: {clinic.goalAr}</p></div>
          <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3">
            {values.map((v) => (
              <li key={v.key} className="flex flex-col gap-3 bg-white p-7"><ValueIcon icon={v.icon} className="size-6 text-teal" /><span className="text-[22px] font-bold">{v.ar}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-20 md:pb-28">
        <div className="container-x">
          <div className="flex flex-wrap items-center justify-between gap-8 rounded-[var(--radius-xl)] bg-gradient-to-l from-teal-dark to-teal px-8 py-16 text-white md:px-16 md:py-20">
            <div className="max-w-[620px]"><h2 className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.3] font-bold">صحتك تستحق أفضل رعاية.</h2><p className="mt-3.5 text-[19px] leading-[1.8] text-[#d8eff2]">تواصل مع فريقنا الطبي واحجز موعدك اليوم.</p></div>
            <Link href="/book" className="btn-white">احجز موعدك الآن</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
