"use client";

import { useEffect } from "react";

const KNOWN_ANCHORS = new Set([
  "programme",
  "bootcamp",
  "domaines",
  "mentors",
  "fellows",
  "partenaires",
  "faq",
  "referents",
]);

function dispatchAnchorOpen(hash: string) {
  const id = hash.replace(/^#/, "").trim();
  if (!id) return;
  if (KNOWN_ANCHORS.has(id)) {
    window.dispatchEvent(
      new CustomEvent("cig-open-anchor", { detail: { id } })
    );
  }
}

export function AnchorAutoExpander() {
  useEffect(() => {
    if (window.location.hash) {
      dispatchAnchorOpen(window.location.hash);
    }

    const onHashChange = () => {
      dispatchAnchorOpen(window.location.hash);
    };

    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || !href.includes("#")) return;
      const hashPart = href.slice(href.indexOf("#"));
      dispatchAnchorOpen(hashPart);
    };

    window.addEventListener("hashchange", onHashChange);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
