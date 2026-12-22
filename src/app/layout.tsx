import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { headers } from "next/headers";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import { AppMotionShell } from "@/components/motion/AppMotionShell";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Innovation universitaire au Bénin`,
    template: `%s | ${siteConfig.name}`,
  },
  description:
    "Programme universitaire d'innovation et d'entrepreneuriat au Bénin. Phase pilote à l'ENEAM (Université d'Abomey-Calavi) et bootcamp de 3 jours du 28 au 30 janvier 2027.",
  keywords: [
    "Campus Innovation Group",
    "ENEAM",
    "Université d'Abomey-Calavi",
    "innovation universitaire Bénin",
    "bootcamp entrepreneuriat Bénin",
    "CIG Innovation Fellows",
  ],
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Innovation universitaire au Bénin`,
    description:
      "Transformer le potentiel universitaire en solutions, en talents et en entreprises. Phase pilote à l'ENEAM (UAC).",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Innovation universitaire au Bénin`,
    description:
      "Bootcamp de 3 jours à l'ENEAM pour transformer de vrais problèmes en projets concrets.",
  },
  alternates: {
    canonical: "/",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN?.trim();
  // Lecture systématique de x-nonce pour forcer le rendu dynamique et injecter le nonce CSP sur tous les scripts Next.js
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="fr"
      className={`${fraunces.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-dvh flex flex-col bg-white text-[#2A1650] antialiased">
        <AppMotionShell>{children}</AppMotionShell>
        {plausibleDomain ? (
          <Script
            defer
            nonce={nonce}
            data-domain={plausibleDomain}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
