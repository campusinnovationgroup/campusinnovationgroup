import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck, Users } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Le programme complet",
  description:
    "Présentation détaillée du constat, du parcours Campus Innovation Group, de la phase pilote à l'ENEAM, des récompenses, des CIG Innovation Fellows et de la FAQ complète.",
};

const DISCONNECTIONS = [
  {
    title: "Étudiants et terrain",
    description:
      "Des étudiants brillants, rarement confrontés à de vrais problèmes économiques et sociaux.",
  },
  {
    title: "Organisations et universités",
    description:
      "Des organisations qui cherchent des solutions concrètes, sans porte d'entrée simple vers les campus.",
  },
  {
    title: "Projets et déploiement",
    description:
      "Des travaux prometteurs qui s'arrêtent trop souvent le jour de la soutenance.",
  },
] as const;

const FULL_STAGES = [
  {
    code: "01 · Explorer",
    detail:
      "Qualifier un problème réel auprès des entreprises, administrations et acteurs concernés et comprendre ses causes profondes.",
  },
  {
    code: "02 · Construire",
    detail:
      "Structurer une équipe pluridisciplinaire réunissant profils techniques, gestion, terrain et communication pour concevoir une réponse concrète.",
  },
  {
    code: "03 · Tester",
    detail:
      "Confronter le prototype ou la maquette opérationnelle aux contraintes réelles et aux premiers utilisateurs.",
  },
  {
    code: "04 · Valider",
    detail:
      "Mesurer l'utilité réelle, ajuster le modèle et valider la faisabilité avec l'appui d'entrepreneurs et d'experts.",
  },
  {
    code: "05 · Déployer",
    detail:
      "Déployer la solution au sein de l'organisation partenaire ou sur le terrain auprès des bénéficiaires visés.",
  },
  {
    code: "06 · Lancer",
    detail:
      "Accompagner la structuration en startup universitaire viable lorsque le potentiel économique ou social est confirmé.",
  },
] as const;

const FULL_DOMAINS = [
  {
    title: "Gestion & Finance",
    description: "Gestion d'entreprise, gestion des risques, fintech et comptabilité appliquée.",
  },
  {
    title: "Santé",
    description: "Accès aux soins, prévention, suivi médical et organisation sanitaire.",
  },
  {
    title: "Agriculture",
    description: "Chaînes de valeur agricoles, transformation et logistique rurale.",
  },
  {
    title: "Administration",
    description: "Services aux usagers, gestion documentaire et efficacité administrative.",
  },
  {
    title: "Éducation",
    description: "Insertion professionnelle, pédagogie et outils d'apprentissage.",
  },
  {
    title: "Droit",
    description: "Conformité, accès à l'information juridique et suivi contractuel.",
  },
  {
    title: "Énergie & Environnement",
    description: "Gestion des déchets, efficacité énergétique et résilience climatique.",
  },
  {
    title: "Autres domaines",
    description: "Commerce, artisanat, transport, culture et services locaux.",
  },
] as const;

const FULL_FAQ = [
  {
    id: "code",
    question: "Faut-il savoir coder ?",
    answer:
      "Non. Un projet n'est pas obligatoirement numérique, et les équipes réunissent des profils complémentaires : gestion, finance, santé, droit, terrain, organisation et technique.",
  },
  {
    id: "startup",
    question: "Faut-il avoir une startup ?",
    answer:
      "Non. Vous pouvez candidater sans entreprise existante et même sans idée précise : l'essentiel est la volonté de résoudre un problème concret.",
  },
  {
    id: "gratuit",
    question: "Est-ce payant ?",
    answer:
      "Non. La participation à la phase pilote et au bootcamp est entièrement gratuite pour les étudiants sélectionnés.",
  },
  {
    id: "eligibilite",
    question: "Qui peut candidater ?",
    answer:
      "Tout étudiant inscrit à l'ENEAM (Université d'Abomey-Calavi), quel que soit son niveau d'études ou sa filière. La 2e édition s'ouvrira ensuite à d'autres établissements.",
  },
  {
    id: "propriete",
    question: "Que devient mon projet ?",
    answer:
      "Il reste le vôtre : aucune prise de participation automatique pour Campus Innovation Group. Une charte écrite claire est signée avant le bootcamp.",
  },
  {
    id: "resultats",
    question: "Quand sont les résultats ?",
    answer: `Les réponses de sélection sont communiquées au plus tard le ${siteConfig.dates.selectionResultsLabel}, avec confirmation de participation avant le ${siteConfig.dates.participantConfirmationLabel}.`,
  },
] as const;

export default function ProgrammePage() {
  return (
    <>
      <SiteHeader />
      <main id="contenu-principal" className="flex-1 bg-white pt-24 pb-16 sm:pt-28 sm:pb-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à l&apos;accueil</span>
          </Link>

          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            {siteConfig.governance.pilotSchool} · Phase pilote
          </p>
          <h1 className="mt-1 font-serif text-[clamp(1.75rem,3vw+0.8rem,2.5rem)] font-semibold text-[#2A1650]">
            Programme détaillé et cadre du bootcamp
          </h1>
          <p className="mt-3 max-w-[70ch] text-base leading-relaxed text-[#6B6577]">
            {siteConfig.initiativeOrigin}. La phase pilote se déploie sur un
            semestre à l&apos;ENEAM, avec l&apos;accord de la Direction de
            l&apos;ENEAM et l&apos;appui académique des référents{" "}
            {siteConfig.governance.academicReferents.join(" et ")}. Une 2e
            édition s&apos;ouvrira ensuite à d&apos;autres écoles.
          </p>

          <section className="mt-10 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A1650]">
              Des talents d&apos;un côté. Des problèmes de l&apos;autre.
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {DISCONNECTIONS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[14px] border border-[#E6DDF5] bg-[#F6F4FA] p-4 space-y-1.5"
                >
                  <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4F485F]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A1650]">
              Un parcours en 6 étapes
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {FULL_STAGES.map((stage) => (
                <div
                  key={stage.code}
                  className="rounded-[14px] border border-[#E6DDF5] bg-[#FBF9FE] p-5"
                >
                  <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                    {stage.code}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6B6577]">
                    {stage.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A1650]">
              Le bootcamp ({siteConfig.dates.bootcampDatesLabel})
            </h2>
            <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
              Pendant 3 jours (Jeudi : choisir un vrai problème, former l&apos;équipe
              et écouter des entrepreneurs ; Vendredi : concevoir, tester et
              améliorer avec des praticiens ; Samedi : convaincre le jury et
              découvrir les lauréats), les équipes transforment un besoin
              concret en projet présentable. Les 3 projets mis à l&apos;honneur
              reçoivent mentorat personnalisé, accès à la 2e édition et visibilité
              auprès des partenaires (autres récompenses annoncées prochainement).
            </p>
          </section>

          <section className="mt-12 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A1650]">
              Tous les domaines d&apos;application
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {FULL_DOMAINS.map((domain) => (
                <div
                  key={domain.title}
                  className="rounded-[12px] border border-[#EFEAF7] bg-white p-4"
                >
                  <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                    {domain.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#6B6577]">{domain.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="fellows" className="mt-12 scroll-mt-24 rounded-[18px] border border-[#DDD2F2] bg-[#F6F4FA] p-6 sm:p-8 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>CIG Innovation Fellows</span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#2A1650]">
              Ne participez pas seulement. Construisez.
            </h2>
            <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
              Les Fellows s&apos;engagent pour mobiliser les talents, organiser des
              activités et chercher des partenaires. Bootcamp et Fellow : deux
              engagements distincts, complémentaires pour préparer la 2e édition.
            </p>
            <div className="pt-2">
              <Button asChild>
                <Link href="/postuler?profil=fellow">
                  <span>Postuler (option Fellow)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </section>

          <section id="faq" className="mt-12 scroll-mt-24 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-[#2A1650]">
              Foire aux questions complète
            </h2>
            <div className="grid gap-3">
              {FULL_FAQ.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[14px] border border-[#E5DFF0] bg-white p-5"
                >
                  <h3 className="font-serif text-base font-semibold text-[#2A1650]">
                    {item.question}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#6B6577]">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-[18px] bg-[#8257C5] p-6 sm:flex-row sm:items-center text-white">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#FEF3C7]" aria-hidden="true" />
              <div>
                <p className="font-serif text-lg font-semibold text-white">
                  Prêt à lancer votre projet ?
                </p>
                <p className="text-xs text-white">
                  Date limite : {siteConfig.dates.applicationDeadlineLabel}
                </p>
              </div>
            </div>
            <Button asChild variant="white" size="lg" className="w-full sm:w-auto text-[#6F42B8] hover:text-[#2A1650]">
              <Link href="/postuler">Postuler</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
