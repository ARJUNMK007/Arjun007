import type { MetadataRoute } from "next";
import { departments, doctors } from "@/lib/clinic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();
  const pages = ["", "/ar", "/about", "/departments", "/doctors", "/services", "/facilities", "/packages", "/gallery", "/blog", "/contact", "/book"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, lastModified: now, changeFrequency: "monthly" as const, priority: p === "" ? 1 : p === "/book" ? 0.9 : 0.7 })),
    ...departments.map((d) => ({ url: `${base}/departments/${d.slug}`, lastModified: now, priority: 0.7 })),
    ...doctors.map((d) => ({ url: `${base}/doctors/${d.slug}`, lastModified: now, priority: 0.6 })),
  ];
}
