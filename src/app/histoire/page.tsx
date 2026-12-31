import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Notre histoire",
  description:
    "Une question restée sans réponse : pourquoi Campus Innovation Group relie les talents universitaires aux problèmes réels à partir de la phase pilote à l'ENEAM.",
  openGraph: {
    title: `Notre histoire | ${siteConfig.name}`,
    description:
      "Comment est né Campus Innovation Group à l'ENEAM, avec la confiance du Dr Mebounou Crescent et du Dr Chabi Taba Wahabou Kassim.",
  },
};

const SIX_STAGES = [
  "Explorer",
  "Construire",
  "Tester",
  "Valider",
  "Déployer",
  "Lancer",
] as const;

const TRAJECTORY = [
  "Prouver à l'ENEAM",
  "Répliquer dans d'autres écoles",
  "Relier les universités du Bénin",
  "Passer à l'échelle nationale",
] as const;

const PRINCIPLES = [
  "Un problème réel d'abord, pas un concours d'idées.",
  "Nous accompagnons ; la recherche, la conception et les tests restent le travail des étudiants.",
  "Les projets restent aux étudiants.",
  "Toutes les filières, tous les domaines.",
  "Aucune promesse que nous ne puissions tenir.",
] as const;

export default function HistoirePage() {
  return (
    <>
      <SiteHeader />
      <main
        id="contenu-principal"
        className="flex-1 bg-white pt-28 pb-16 sm:pt-32 sm:pb-24"
      >
        <div className="mx-auto max-w-[680px] px-4 sm:px-6 space-y-10">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </Link>

            <header className="space-y-2 pt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
                {siteConfig.governance.pilotSchool}
              </p>
              <h1 className="font-serif text-[clamp(1.85rem,3vw+0.85rem,2.6rem)] font-semibold leading-tight text-[#2A1650]">
                Notre histoire.
              </h1>
              <p className="font-serif text-lg sm:text-xl text-[#4F485F]">
                Une question restée sans réponse.
              </p>
            </header>
          </div>

          <div className="border-l-2 border-[#6F42B8]/35 pl-5 sm:pl-7 space-y-10">
            <section className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                1. Le point de départ
              </p>
              <p className="text-base leading-relaxed text-[#2A1650]">
                Chaque année, les universités publiques béninoises forment des
                milliers d&apos;étudiants talentueux, créatifs et ambitieux.
                Pourtant, trop peu de solutions utilisées dans le pays sont
                conçues par leurs étudiants. Nous nous sommes demandé pourquoi.
              </p>
            </section>

            <section className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                2. Une expérience qui a ouvert les yeux
              </p>
              <p className="text-base leading-relaxed text-[#2A1650]">
                Le programme Talent4Start – Benin to World, organisé par Future
                Studio et Epitech Bénin, offre à des étudiants un accompagnement
                par des experts, une confrontation à des problèmes réels et un
                encadrement vers la création de startups innovantes. Constat :
                quand les talents bénéficient d&apos;un véritable écosystème
                d&apos;innovation, ils deviennent capables de produire des
                solutions de niveau international.
              </p>
              <blockquote className="border-l-2 border-[#B8862D] pl-4 font-serif text-xl sm:text-2xl font-medium leading-snug text-[#2A1650]">
                « Pourquoi un tel programme n&apos;existe-t-il pas encore dans
                les universités publiques du Bénin ? »
              </blockquote>
            </section>

            <section className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                3. Ce que nous avons découvert
              </p>
              <p className="text-base leading-relaxed text-[#2A1650]">
                En échangeant avec de nombreux étudiants, nous avons compris que
                les idées ne manquent pas : administration publique, santé,
                agriculture, éducation, fiscalité, transports, économie
                numérique, intelligence artificielle, gouvernance.
              </p>
              <blockquote className="border-l-2 border-[#6F42B8] pl-4 font-serif text-lg sm:text-xl font-medium leading-relaxed text-[#2A1650]">
                « Le véritable défi n&apos;est pas l&apos;absence d&apos;idées,
                mais l&apos;absence d&apos;un mécanisme pour les transformer en
                projets concrets, accompagnés, expérimentés puis déployés. »
              </blockquote>
            </section>

            <section className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                4. Notre conviction
              </p>
              <p className="text-base leading-relaxed text-[#2A1650]">
                Chaque spécialité universitaire peut devenir une capacité de
                résolution de problèmes. Une innovation peut être financière,
                juridique, agricole, organisationnelle, sociale ou
                technologique. Le numérique en fait partie, parmi d&apos;autres.
              </p>
            </section>

            <section className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                5. Ce que nous construisons
              </p>
              <p className="text-base leading-relaxed text-[#2A1650]">
                Campus Innovation Group relie les talents des universités aux
                problèmes réels des organisations. Un chemin en six étapes :
                Explorer, Construire, Tester, Valider, Déployer, Lancer. Notre
                objectif : que les défis du Bénin deviennent les projets des
                étudiants béninois.
              </p>
              <ol className="flex flex-wrap items-center gap-2 pt-1 text-xs sm:text-sm font-medium text-[#2A1650]">
                {SIX_STAGES.map((stage, idx) => (
                  <li
                    key={stage}
                    className="rounded-[10px] border border-[#E5DFF0] bg-[#F6F4FA] px-3 py-1.5"
                  >
                    <span className="text-[#6F42B8] font-semibold">
                      0{idx + 1}.
                    </span>{" "}
                    {stage}
                  </li>
                ))}
              </ol>
            </section>

            <section className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                6. Où nous en sommes
              </p>
              <p className="text-base leading-relaxed text-[#2A1650]">
                Le 15 décembre 2026, la Direction de l&apos;ENEAM nous a notifié
                son accord pour une phase pilote d&apos;un semestre, en vue
                d&apos;une première évaluation. Ce pilote sert à tester le
                modèle, à l&apos;améliorer et à le documenter. Son temps fort :
                le bootcamp {siteConfig.dates.bootcampDatesShortLabel}.
              </p>
            </section>

            <section className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                7. Où nous allons
              </p>
              <ol className="grid gap-2 sm:grid-cols-2 text-sm text-[#2A1650]">
                {TRAJECTORY.map((step, idx) => (
                  <li
                    key={step}
                    className="rounded-[12px] border border-[#E5DFF0] bg-[#FBF9FE] px-3.5 py-2.5 font-medium"
                  >
                    <span className="text-[#78520E] font-semibold mr-1.5">
                      {idx + 1}.
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </section>

            <section className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                8. Nos principes
              </p>
              <ul className="space-y-2 text-base text-[#2A1650]">
                {PRINCIPLES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8862D]"
                    />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                9. Avec qui
              </p>
              <p className="text-base leading-relaxed text-[#2A1650]">
                Dès les premiers échanges,{" "}
                <strong className="font-semibold text-[#2A1650]">
                  Dr Mebounou Crescent
                </strong>{" "}
                et{" "}
                <strong className="font-semibold text-[#2A1650]">
                  Dr Chabi Taba Wahabou Kassim
                </strong>{" "}
                sont les deux référents qui ont cru au projet et accompagné son
                lancement.
              </p>
              {/* TODO: intitulés à faire valider par les intéressés avant la mise en ligne */}
              <p className="text-base leading-relaxed text-[#4F485F]">
                Avec l&apos;accord de la Direction de l&apos;ENEAM (Université
                d&apos;Abomey-Calavi). Référents académiques : Dr Mebounou
                Crescent, chef de département de gestion comptable et financière
                d&apos;ENEAM et coordonnateur de DECOGEF ENEAM ; Dr Chabi Taba
                Wahabou Kassim, enseignant en informatique à ENEAM et IFRI.
              </p>
            </section>
          </div>

          <section className="rounded-[18px] border border-[#E5DFF0] bg-[#F6F4FA] p-6 space-y-4">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2A1650]">
              Cette histoire s&apos;écrit avec vous.
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/postuler">
                  <span>Postuler</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                <Link href="/postuler?profil=fellow">Devenir Fellow</Link>
              </Button>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
