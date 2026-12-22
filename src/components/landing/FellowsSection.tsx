"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible } from "@/components/ui/Collapsible";
import { MotionReveal } from "@/components/motion/MotionReveal";
import { ViewportPause } from "@/components/motion/ViewportPause";
import { useMotionPreferences } from "@/components/motion/MotionProvider";
import { cn } from "@/lib/utils";

const NETWORK_NODES = [
  { cx: 28, cy: 36, r: 4, mobile: true },
  { cx: 74, cy: 20, r: 5, mobile: true },
  { cx: 122, cy: 48, r: 4, mobile: true },
  { cx: 168, cy: 24, r: 6, mobile: true },
  { cx: 214, cy: 52, r: 4.5, mobile: true },
  { cx: 262, cy: 22, r: 5, mobile: true },
  { cx: 304, cy: 44, r: 4, mobile: true },
  { cx: 98, cy: 76, r: 4.5, mobile: true },
  { cx: 192, cy: 82, r: 5, mobile: true },
  { cx: 246, cy: 74, r: 4, mobile: true },
  { cx: 48, cy: 72, r: 3.5, mobile: false },
  { cx: 146, cy: 14, r: 3.5, mobile: false },
  { cx: 142, cy: 78, r: 3.5, mobile: false },
  { cx: 286, cy: 78, r: 3.5, mobile: false },
  { cx: 212, cy: 18, r: 3.5, mobile: false },
  { cx: 56, cy: 16, r: 3.5, mobile: false },
] as const;

const NETWORK_LINKS = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [1, 7],
  [7, 2],
  [2, 8],
  [4, 8],
  [8, 9],
  [9, 6],
  [0, 10],
  [10, 7],
  [1, 11],
  [11, 3],
  [7, 12],
  [12, 8],
  [9, 13],
  [3, 14],
  [14, 5],
  [0, 15],
  [15, 1],
] as const;

function FellowsNetwork({ paused }: { paused: boolean }) {
  const { effectiveMode, isMobile } = useMotionPreferences();
  const visibleNodes = isMobile
    ? NETWORK_NODES.filter((n) => n.mobile)
    : NETWORK_NODES;

  return (
    <MotionReveal variant="fadeIn">
      <svg
        viewBox="0 0 330 96"
        fill="none"
        aria-hidden="true"
        className="mt-4 h-[84px] w-full max-w-[360px] md:h-[96px]"
      >
        {NETWORK_LINKS.map(([aIdx, bIdx]) => {
          const a = NETWORK_NODES[aIdx];
          const b = NETWORK_NODES[bIdx];
          if (isMobile && (!a.mobile || !b.mobile)) return null;
          return (
            <line
              key={`${aIdx}-${bIdx}`}
              x1={a.cx}
              y1={a.cy}
              x2={b.cx}
              y2={b.cy}
              stroke="#8257C5"
              strokeOpacity="0.32"
              strokeWidth="1.25"
            />
          );
        })}
        {visibleNodes.map((node, idx) => (
          <circle
            key={`${node.cx}-${node.cy}`}
            cx={node.cx}
            cy={node.cy}
            r={node.r}
            fill={idx % 4 === 0 ? "#B8862D" : "#6F42B8"}
            className={cn(
              !paused && effectiveMode === "full"
                ? idx % 2 === 0
                  ? "cig-ambient-a"
                  : "cig-ambient-b"
                : undefined
            )}
          />
        ))}
      </svg>
    </MotionReveal>
  );
}

export function FellowsSection() {
  return (
    <section
      id="fellows"
      className="scroll-mt-20 overflow-x-clip bg-[#EFEAF8] py-6 md:py-22"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <MotionReveal className="rounded-[20px] border border-[#DDD2F2] bg-white/85 p-4 sm:p-10 lg:p-12 shadow-[0_10px_30px_-14px_rgba(42,22,80,0.12)]">
          <div className="grid items-center gap-4 md:gap-6 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8 space-y-2.5 md:space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2D6F5] bg-[#F6F4FA] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CIG Innovation Fellows</span>
              </div>

              <h2 className="font-serif text-[clamp(1.375rem,2.2vw+0.75rem,1.95rem)] font-semibold text-[#2A1650]">
                Rejoignez la communauté qui construit l&apos;écosystème
              </h2>

              <p className="max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
                Au-delà du bootcamp, des étudiants engagés peuvent détecter et
                mobiliser les talents, organiser des activités sur les campus et
                nouer des partenariats.
              </p>

              <Collapsible
                label="Comment ça marche"
                closedLabel="Comment ça marche"
                openLabel="Masquer le détail"
                mobileOnly
                sectionAnchor="fellows"
                triggerClassName="w-auto px-4 py-2 text-xs font-semibold text-[#6F42B8]"
              >
                <p className="pt-2 md:pt-0 max-w-[70ch] text-sm sm:text-base leading-relaxed text-[#6B6577]">
                  Participer au bootcamp et devenir Fellow sont deux engagements
                  complémentaires et indépendants : vous pouvez rechercher des
                  financements pour les projets prometteurs, animer la communauté
                  et contribuer toute l&apos;année.
                </p>
              </Collapsible>

              <ViewportPause className="hidden md:block">
                {(paused) => <FellowsNetwork paused={paused} />}
              </ViewportPause>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/postuler?profil=fellow">
                  <span>Devenir Fellow</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
