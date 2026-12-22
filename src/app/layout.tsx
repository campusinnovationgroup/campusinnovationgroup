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
    "Une initiative d'étudiants béninois pour l'innovation universitaire. Bootcamp de 3 jours à l'ENEAM du 28 au 30 janvier 2027.",
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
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
    title: `${siteConfig.name} — ${siteConfig.hero.title}`,
    description:
      "3 jours. De vrais problèmes. Des mentors. Du 28 au 30 janvier 2027 à l'ENEAM.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.hero.title}`,
    description:
      "3 jours. De vrais problèmes. Des mentors. Du 28 au 30 janvier 2027 à l'ENEAM.",
  },
  alternates: {
    canonical: "/",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: siteConfig.name,
  alternateName: siteConfig.shortName,
  description: siteConfig.footerDescription,
  url: siteConfig.url,
  email: siteConfig.contact.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Cotonou / Abomey-Calavi",
    addressCountry: "BJ",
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
        <script
          type="application/ld+json"
          nonce={nonce}
          suppressHydrationWarning
        >
          {JSON.stringify(organizationJsonLd)}
        </script>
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
