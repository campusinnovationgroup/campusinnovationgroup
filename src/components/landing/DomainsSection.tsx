"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  ChevronDown,
  HeartPulse,
  Sprout,
  Landmark,
  GraduationCap,
  Scale,
  Leaf,
  Layers,
} from "lucide-react";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { ShowMore } from "@/components/ui/ShowMore";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { MOTION_DISTANCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const DOMAINS = [
  {
    icon: Briefcase,
    title: "Gestion & Finance",
    subtitle: "Gestion d'entreprise, gestion des risques, fintech",
  },
  {
    icon: HeartPulse,
    title: "Santé",
    subtitle: "Accès aux soins, prévention, organisation sanitaire",
  },
  {
    icon: Sprout,
    title: "Agriculture",
    subtitle: "Chaînes de valeur, transformation, logistique rurale",
  },
  {
    icon: Landmark,
    title: "Administration",
    subtitle: "Services aux usagers, gestion documentaire, efficacité",
  },
  {
    icon: GraduationCap,
    title: "Éducation",
    subtitle: "Insertion, pédagogie, outils d'apprentissage",
  },
  {
    icon: Scale,
    title: "Droit",
    subtitle: "Conformité, accès à l'information juridique, contrats",
  },
  {
    icon: Leaf,
    title: "Énergie & Environnement",
    subtitle: "Gestion des déchets, efficacité énergétique, climat",
  },
  {
    icon: Layers,
    title: "Autres domaines",
    subtitle: "Commerce, artisanat, transport, culture, services locaux",
  },
] as const;

function DomainCard({
  domain,
  index,
  mobileOpen,
  onToggleMobile,
}: {
  domain: (typeof DOMAINS)[number];
  index: number;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}) {
  const { effectiveMode, isMobile, isTouchDevice, compactMobile } =
    useMotionPreferences();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const Icon = domain.icon;

  const enableDesktopTilt =
    effectiveMode === "full" && !isMobile && !isTouchDevice;

  // Cascade diagonale (col + row) sur ordinateur
  const row = Math.floor(index / 4);
  const col = index % 4;
  const diagonalDelay = (row + col) * 0.055;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableDesktopTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const maxDeg = MOTION_DISTANCE.tiltMaxDeg;
    setTilt({
      rx: Math.max(-maxDeg, Math.min(maxDeg, -ny * maxDeg * 2)),
      ry: Math.max(-maxDeg, Math.min(maxDeg, nx * maxDeg * 2)),
    });
  };

  const resetTilt = () => {
    if (tilt.rx !== 0 || tilt.ry !== 0) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  return (
    <MotionReveal delay={diagonalDelay} className="h-full">
      <div
        onPointerMove={handleMove}
        onPointerLeave={resetTilt}
        style={
          enableDesktopTilt && (tilt.rx !== 0 || tilt.ry !== 0)
            ? {
                transform: `perspective(700px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                transition: "transform 160ms cubic-bezier(0.16, 1, 0.3, 1)",
              }
            : undefined
        }
        className="group h-full min-w-0 rounded-[14px] border border-[#E6DDF5] bg-white p-2.5 sm:p-5 transition-[border-color,background-color,box-shadow,transform] duration-200 hover:border-[#6F42B8] hover:bg-[#FBF9FE] hover:shadow-[0_8px_24px_-12px_rgba(111,66,184,0.28)]"
      >
        <h3 className="m-0">
          {/* Puce cliquable compacte sur mobile (< 768px) */}
          <button
            type="button"
            aria-expanded={compactMobile ? mobileOpen : true}
            onClick={onToggleMobile}
            className="flex min-h-[44px] w-full items-center justify-between gap-1.5 text-left md:hidden cursor-pointer active:scale-[0.98]"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#F6F4FA] text-[#6F42B8]">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="min-w-0 font-serif text-[13px] font-semibold leading-tight text-[#2A1650]">
                {domain.title}
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "h-4 w-4 shrink-0 text-[#6F42B8] transition-transform duration-300",
                mobileOpen && "rotate-180"
              )}
            />
          </button>

          {/* En-tête tablette/ordinateur */}
          <span className="hidden md:block">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F6F4FA] text-[#6F42B8] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#6F42B8] group-hover:text-white">
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <span className="mt-3.5 block font-serif text-base font-semibold text-[#2A1650]">
              {domain.title}
            </span>
          </span>
        </h3>

        {/* Descriptif replié sur mobile sauf puce sélectionnée, toujours visible dès md et sans JS */}
        <div
          data-open={mobileOpen ? "true" : "false"}
          className={cn(
            "cig-collapsible-panel grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            mobileOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] md:grid-rows-[1fr]"
          )}
        >
          <div
            className={cn(
              "cig-collapsible-inner overflow-hidden transition-[opacity,transform] duration-300",
              mobileOpen
                ? "visible opacity-100 translate-y-0"
                : "invisible opacity-0 -translate-y-1 md:visible md:opacity-100 md:translate-y-0"
            )}
          >
            <p className="pt-2 text-xs sm:text-sm leading-relaxed text-[#6B6577] md:pt-1.5">
              {domain.subtitle}
            </p>
          </div>
        </div>
      </div>
    </MotionReveal>
  );
}

export function DomainsSection() {
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  useEffect(() => {
    const onOpenAnchor = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (custom.detail?.id === "domaines") {
        setSelectedTitle(DOMAINS[0].title);
      }
    };
    window.addEventListener("cig-open-anchor", onOpenAnchor);
    return () => window.removeEventListener("cig-open-anchor", onOpenAnchor);
  }, []);

  return (
    <section
      id="domaines"
      className="scroll-mt-20 overflow-x-clip bg-white py-6 md:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="max-w-[70ch]">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#78520E]">
            Domaines ciblés
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
            Des solutions ancrées dans les réalités économiques et sociales.
          </h2>
        </MotionReveal>

        <div className="mt-4 md:mt-10">
          <ShowMore
            initialMobileCount={4}
            moreLabel="Voir tous les domaines (4 autres)"
            lessLabel="Réduire les domaines"
            sectionAnchor="domaines"
            gridClassName="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 md:gap-4"
          >
            {DOMAINS.map((domain, idx) => (
              <DomainCard
                key={domain.title}
                domain={domain}
                index={idx}
                mobileOpen={selectedTitle === domain.title}
                onToggleMobile={() =>
                  setSelectedTitle((prev) =>
                    prev === domain.title ? null : domain.title
                  )
                }
              />
            ))}
          </ShowMore>
        </div>

        <MotionReveal delay={0.1}>
          <p className="mt-4 md:mt-8 rounded-[12px] border border-[#E5DFF0] bg-[#F6F4FA] px-4 py-2.5 md:px-5 md:py-3.5 text-xs sm:text-sm text-[#2A1650]">
            Tous les domaines sont acceptés, dès lors que le projet répond à un
            problème réel. Un projet n&apos;est pas obligatoirement numérique.
          </p>
        </MotionReveal>
      </div>
    </section>
  );
}
