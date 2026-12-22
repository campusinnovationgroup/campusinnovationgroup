import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Informations légales relatives au site de Campus Innovation Group (CIG).",
};

export default function MentionsLegalesPage() {
  return (
    <>
      <SiteHeader />
      <main
        id="contenu-principal"
        className="flex-1 bg-white pt-28 pb-16 sm:pt-32 sm:pb-24"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Retour à l&apos;accueil</span>
          </Link>

          <h1 className="mt-4 font-serif text-[clamp(1.65rem,2.5vw+0.85rem,2.25rem)] font-semibold text-[#2A1650]">
            Mentions légales
          </h1>
          <p className="mt-3 rounded-[12px] border border-[#EAD6AA] bg-[#FDF8EE] px-4 py-3 text-sm text-[#78520E]">
            Document de départ à faire relire et valider juridiquement avant le
            lancement public officiel.
          </p>

          <div className="mt-8 space-y-8 text-sm sm:text-[15px] leading-relaxed text-[#2A1650]">
            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                1. Éditeur du site
              </h2>
              <p className="text-[#6B6577]">
                Le présent site est édité pour le projet d&apos;innovation
                universitaire <strong>{siteConfig.name} ({siteConfig.shortName})</strong>,
                initié et coordonné par{" "}
                <strong>{siteConfig.governance.coInitiators.join(" et ")}</strong>.
              </p>
              <p className="text-[#6B6577]">
                <strong>Statut :</strong> {siteConfig.legalStatusNote}
              </p>
              <p className="text-[#6B6577]">
                <strong>Cadre académique pilote :</strong> Phase pilote menée à
                l&apos;ENEAM (Université d&apos;Abomey-Calavi) avec l&apos;accord
                de la Direction. Référents académiques :{" "}
                {siteConfig.governance.academicReferents.join(", ")}.
              </p>
            </section>

            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">2. Contact</h2>
              <p className="text-[#6B6577]">
                Adresse e-mail :{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-block py-2 break-all text-[#6F42B8] hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
              </p>
              <p className="text-[#6B6577]">
                Téléphone / WhatsApp :{" "}
                {siteConfig.contact.phones.map((p) => p.label).join(" / ")}
              </p>
              <p className="text-[#6B6577]">
                Localisation : {siteConfig.contact.location}
              </p>
            </section>

            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                3. Hébergement et traitement technique
              </h2>
              <p className="text-[#6B6577]">
                Le site applicatif est conçu pour un hébergement sur l&apos;infrastructure
                cloud <strong>Vercel</strong> (connexion HTTPS obligatoire) et le
                stockage sécurisé des données sur <strong>Supabase</strong>{" "}
                (PostgreSQL avec contrôle d&apos;accès et sauvegardes automatiques).
              </p>
            </section>

            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                4. Propriété intellectuelle et projets des candidats
              </h2>
              <p className="text-[#6B6577]">
                L&apos;identité visuelle, le logo, la structure et les contenus
                éditoriaux de Campus Innovation Group sont réservés au projet CIG.
                Les idées et projets portés par les candidats restent leur
                propriété exclusive : aucune prise de participation automatique
                n&apos;est exigée par CIG ; les conditions d&apos;accompagnement
                font l&apos;objet d&apos;une charte écrite préalable au bootcamp.
              </p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
