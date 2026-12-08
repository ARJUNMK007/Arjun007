import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { articles } from "@/lib/clinic";
import { PageHero } from "@/components/site/ui";
import { BlogList } from "@/components/site/BlogList";

export const metadata: Metadata = {
  title: "Health Articles",
  description: "Health guidance from the specialists of Ibn Sina Pro Care Clinic.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const featured = articles[0];
  return (
    <>
      <PageHero crumbs={[{ label: "Health Articles" }]} title="Health guidance from our specialists."
        lead="Practical, trustworthy reading on prevention, chronic care, women’s health and more." />
      <section aria-label="Articles" className="pt-16 pb-20 md:pb-28">
        <div className="container-x flex flex-col gap-16">
          <article className="group grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <div className="zoom relative h-[320px] rounded-[32px] bg-[#ddebee] md:h-[440px]"><Image src={featured.image} alt="" fill priority sizes="(min-width:1024px) 700px, 100vw" className="object-cover" /></div>
            <div className="flex flex-col gap-[18px]">
              <div className="flex items-center gap-2.5"><span className="chip">Featured</span><span className="text-sm text-ink-2">{featured.category} · Draft</span></div>
              <h2 className="h2 transition group-hover:text-teal">{featured.title}</h2>
              <p className="prose-muted text-[17px]">This article is a draft topic. It will be written and medically reviewed by an Ibn Sina Pro Care specialist before publishing.</p>
              <Link href="/book" className="font-semibold text-teal">Have a question? Book a consultation →</Link>
            </div>
          </article>
          <BlogList />
        </div>
      </section>
    </>
  );
}
