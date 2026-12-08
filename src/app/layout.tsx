import type { Metadata, Viewport } from "next";
import "./globals.css";
import { clinic } from "@/lib/clinic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${clinic.name} – Your Health, Our Priority`,
    template: `%s | ${clinic.name}`,
  },
  description:
    "Comprehensive healthcare in Aziziyah, Jeddah for over four decades: emergency care, internal medicine, OB/GYN, dental, orthopedics, radiology, laboratory and residency medical tests.",
  applicationName: clinic.name,
  keywords: ["clinic Jeddah", "Aziziyah clinic", "Ibn Sina Pro Care", "مجمع ابن سينا", "residency medical test Jeddah", "dental clinic Jeddah"],
  openGraph: {
    type: "website",
    siteName: clinic.name,
    locale: "en_US",
    alternateLocale: ["ar_SA"],
    images: [{ url: "/images/team-corridor.jpg", width: 1200, height: 630, alt: clinic.name }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/images/logo-mark.png", apple: "/images/logo-mark.png" },
  alternates: { languages: { en: "/", ar: "/ar" } },
};

export const viewport: Viewport = {
  themeColor: "#207780",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
