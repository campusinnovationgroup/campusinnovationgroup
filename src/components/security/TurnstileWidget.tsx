"use client";

import React, { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "compact" | "flexible";
          language?: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface TurnstileWidgetProps {
  siteKey?: string;
  onTokenChange: (token: string) => void;
}

export function TurnstileWidget({
  siteKey,
  onTokenChange,
}: TurnstileWidgetProps) {
  const resolvedSiteKey =
    siteKey?.trim() || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (!resolvedSiteKey) return;

    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current);
      }
      const availableWidth = containerRef.current.clientWidth || window.innerWidth;
      const widgetSize = availableWidth < 310 ? "compact" : "normal";

      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: resolvedSiteKey,
        theme: "light",
        size: widgetSize,
        language: "fr",
        callback: (token) => {
          setStatusMessage(null);
          onTokenChangeRef.current(token);
        },
        "expired-callback": () => {
          onTokenChangeRef.current("");
          setStatusMessage("Vérification expirée, merci de la valider à nouveau.");
        },
        "error-callback": () => {
          onTokenChangeRef.current("");
          setStatusMessage("Impossible de charger la vérification anti-robot.");
        },
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
      );

      const handleLoad = () => mountWidget();

      if (existingScript) {
        existingScript.addEventListener("load", handleLoad);
      } else {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.addEventListener("load", handleLoad);
        document.head.appendChild(script);
      }

      return () => {
        cancelled = true;
        if (existingScript) {
          existingScript.removeEventListener("load", handleLoad);
        }
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.remove(widgetIdRef.current);
        }
      };
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
    };
  }, [resolvedSiteKey]);

  if (!resolvedSiteKey) {
    const isProd = process.env.NODE_ENV === "production";
    return (
      <div
        className={
          isProd
            ? "rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]"
            : "rounded-[12px] border border-dashed border-[#D9D1E8] bg-[#F6F4FA] px-4 py-3 text-xs text-[#6B6577]"
        }
      >
        {isProd
          ? "Vérification anti-spam Cloudflare Turnstile non configurée : ajoutez NEXT_PUBLIC_TURNSTILE_SITE_KEY et TURNSTILE_SECRET_KEY dans Vercel pour activer l'envoi."
          : "Protection anti-spam Cloudflare Turnstile inactive en développement local (configurez NEXT_PUBLIC_TURNSTILE_SITE_KEY et TURNSTILE_SECRET_KEY avant la mise en production)."}
      </div>
    );
  }

  return (
    <div className="max-w-full overflow-x-auto space-y-2">
      <div ref={containerRef} className="min-h-[65px] max-w-full" />
      {statusMessage && (
        <p className="text-xs text-[#B91C1C]" role="alert">
          {statusMessage}
        </p>
      )}
    </div>
  );
}
