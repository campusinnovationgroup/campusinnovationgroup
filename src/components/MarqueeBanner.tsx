import React from "react";
import { bannerItems } from "@/content/fr";
import { siteConfig } from "@/config/site";

const REPEATS_PER_GROUP = 2;

function renderBannerText(item: string) {
  const names = siteConfig.governance.academicReferents;
  const escaped = names.map((n) =>
    n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const pattern = new RegExp(`(${escaped.join("|")})`, "g");
  const parts = item.split(pattern);

  return parts.map((part, idx) =>
    (names as readonly string[]).includes(part) ? (
      <strong key={idx} className="marquee__referent">
        {part}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function DiamondSeparator() {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 8 8"
      aria-hidden="true"
      className="marquee__diamond"
    >
      <polygon points="4,0 8,4 4,8 0,4" fill="#FEF3C7" />
    </svg>
  );
}

function renderGroupContent() {
  const cycles = Array.from({ length: REPEATS_PER_GROUP });

  return cycles.flatMap((_, cycleIdx) =>
    bannerItems.map((text, itemIdx) => {
      const isRepeat = cycleIdx > 0;
      const isLastPrimary =
        cycleIdx === 0 && itemIdx === bannerItems.length - 1;

      return (
        <span
          key={`${cycleIdx}-${itemIdx}`}
          aria-hidden={isRepeat ? "true" : undefined}
          className={[
            "marquee__item",
            isRepeat ? "marquee__item--repeat" : "",
            isLastPrimary ? "marquee__item--last-primary" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <span>{renderBannerText(text)}</span>
          <DiamondSeparator />
        </span>
      );
    })
  );
}

export function MarqueeBanner() {
  return (
    <div className="marquee-shell">
      <div role="region" aria-label="Informations clés" className="marquee">
        <div className="marquee__track">
          <div className="marquee__group">{renderGroupContent()}</div>
          <div className="marquee__group" aria-hidden="true">
            {renderGroupContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
