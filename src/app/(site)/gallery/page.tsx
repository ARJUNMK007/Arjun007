import type { Metadata } from "next";
import { PageHero } from "@/components/site/ui";
import { GalleryGrid } from "@/components/site/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Inside Ibn Sina Pro Care Clinic – facilities, our team and patient care.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageHero crumbs={[{ label: "Gallery" }]} title="Inside the clinic." />
      <section aria-label="Photos" className="pt-12 pb-20 md:pb-28">
        <div className="container-x">
          <GalleryGrid />
          <p className="mt-6 text-center text-sm text-ink-2">Images from the clinic profile. Replace with on-site photography from Admin › Gallery.</p>
        </div>
      </section>
    </>
  );
}
