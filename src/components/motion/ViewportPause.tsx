"use client";

import React, { useEffect, useRef, useState } from "react";

interface ViewportPauseProps {
  children: (paused: boolean) => React.ReactNode;
  className?: string;
}

/**
 * Met en pause les animations en boucle dès que la section sort de l'écran.
 */
export function ViewportPause({ children, className }: ViewportPauseProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-cig-paused={!inView ? "true" : undefined}
      className={className}
    >
      {children(!inView)}
    </div>
  );
}
