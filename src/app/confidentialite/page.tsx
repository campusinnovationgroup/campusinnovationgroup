import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PrivacyRequestForm } from "@/components/legal/PrivacyRequestForm";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de protection des données personnelles de Campus Innovation Group, conforme au cadre légal béninois (Code du numérique, APDP).",
};

export const dynamic = "force-dynamic";

export default function ConfidentialitePage() {
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    process.env.TURNSTILE_SITE_KEY ||
    "";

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
            Politique de confidentialité
          </h1>

          {/* Résumé en 5 lignes */}
          <div className="mt-4 rounded-[14px] border border-[#DDD2F2] bg-[#F6F4FA] p-4 sm:p-5 text-sm leading-relaxed text-[#2A1650]">
            <p className="font-semibold text-[#2A1650] mb-2">En bref :</p>
            <ul className="space-y-1 text-xs sm:text-sm text-[#6B6577]">
              <li>
                <strong className="text-[#2A1650]">Ce que nous collectons :</strong>{" "}
                identité académique, réponses de candidature ou de partenariat.
              </li>
              <li>
                <strong className="text-[#2A1650]">Pourquoi :</strong>{" "}
                sélection au bootcamp, organisation des équipes et coordination partenaires.
              </li>
              <li>
                <strong className="text-[#2A1650]">Combien de temps :</strong>{" "}
                durée du pilote, 24 mois maximum après clôture.
              </li>
              <li>
                <strong className="text-[#2A1650]">Vos droits :</strong>{" "}
                accès, rectification, opposition et suppression à tout moment.
              </li>
              <li>
                <strong className="text-[#2A1650]">Contact :</strong>{" "}
                {siteConfig.contact.email} ou le formulaire ci-dessous.
              </li>
            </ul>
          </div>

          <p className="mt-4 rounded-[12px] border border-[#EAD6AA] bg-[#FDF8EE] px-4 py-3 text-sm text-[#78520E]">
            Texte de départ établi dans l&apos;esprit du Code du numérique de la
            République du Bénin (Livre V relatif à la protection des données à
            caractère personnel, sous le contrôle de l&apos;APDP). À faire
            valider juridiquement et déclarer si requis avant le lancement.
          </p>

          <div className="mt-8 space-y-8 text-sm sm:text-[15px] leading-relaxed text-[#2A1650]">
            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                1. Responsable de la collecte
              </h2>
              <p className="text-[#6B6577]">
                Les données recueillies sur ce site le sont par l&apos;équipe
                coordinatrice de <strong>{siteConfig.name}</strong> (projet en
                phase pilote dont la constitution juridique est en cours). Contact :{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-block py-2 break-all text-[#6F42B8] hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
                .
              </p>
            </section>

            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                2. Données collectées et finalités
              </h2>
              <p className="text-[#6B6577]">
                Nous limitons strictement la collecte aux informations nécessaires
                aux finalités suivantes :
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#6B6577]">
                <li>
                  <strong>Candidatures étudiantes (/postuler) :</strong> évaluation
                  de l&apos;éligibilité au bootcamp de la phase pilote, constitution
                  des équipes, suivi de l&apos;engagement « CIG Innovation Fellows »
                  et analyse agrégée des besoins entrepreneuriaux universitaires.
                </li>
                <li>
                  <strong>Demandes de partenariat (/partenaires) :</strong> prise de
                  contact et coordination avec les entreprises et institutions
                  souhaitant soutenir le programme.
                </li>
                <li>
                  <strong>Reprise de contact (optionnelle) :</strong> uniquement si
                  vous cochez explicitement la case correspondante pour la 2e
                  édition.
                </li>
              </ul>
              <p className="text-[#6B6577]">
                Aucune donnée sensible inutile n&apos;est collectée et aucune
                donnée n&apos;est vendue ou cédée à des tiers commerciaux.
              </p>
            </section>

            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                3. Sécurité et confidentialité des accès
              </h2>
              <p className="text-[#6B6577]">
                Les candidatures ne sont jamais publiques. Elles sont stockées dans
                une base PostgreSQL protégée par Row Level Security (RLS), chiffrées
                en transit (HTTPS) et accessibles uniquement aux membres habilités
                de l&apos;équipe via un espace d&apos;administration protégé par
                authentification à deux facteurs (MFA) et journalisation des accès.
                Le site n&apos;utilise aucun script publicitaire ni traceur tiers
                invasif.
              </p>
            </section>

            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                4. Durée de conservation
              </h2>
              <p className="text-[#6B6577]">
                Les données liées aux candidatures sont conservées pour la durée
                de la phase pilote et, sauf demande de suppression de votre part,
                au maximum 24 mois à compter de la clôture de l&apos;édition afin
                d&apos;assurer le suivi des lauréats et des Fellows.
              </p>
            </section>

            <section className="space-y-2 max-w-[70ch]">
              <h2 className="font-serif text-xl font-semibold">
                5. Vos droits (Code du numérique / APDP Bénin)
              </h2>
              <p className="text-[#6B6577]">
                Vous disposez d&apos;un droit d&apos;accès, de rectification,
                d&apos;opposition et de suppression des données vous concernant.
                Pour exercer ces droits, utilisez le formulaire ci-dessous ou écrivez
                à{" "}
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-block py-2 break-all text-[#6F42B8] hover:underline"
                >
                  {siteConfig.contact.email}
                </a>
                .
              </p>
              <PrivacyRequestForm turnstileSiteKey={turnstileSiteKey} />
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
