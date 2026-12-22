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
  onTokenChange: (token: string) => void;
}

export function TurnstileWidget({ onTokenChange }: TurnstileWidgetProps) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: "light",
        language: "fr",
        callback: (token) => {
          setStatusMessage(null);
          onTokenChange(token);
        },
        "expired-callback": () => {
          onTokenChange("");
          setStatusMessage("Vérification expirée, merci de la valider à nouveau.");
        },
        "error-callback": () => {
          onTokenChange("");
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
  }, [siteKey, onTokenChange]);

  if (!siteKey) {
    return (
      <div className="rounded-[12px] border border-dashed border-[#D9D1E8] bg-[#F6F4FA] px-4 py-3 text-xs text-[#6B6577]">
        Protection anti-spam Cloudflare Turnstile inactive en environnement local
        (configurez <code className="font-mono text-[#2A1650]">NEXT_PUBLIC_TURNSTILE_SITE_KEY</code>{" "}
        avant la mise en production).
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div ref={containerRef} className="min-h-[65px]" />
      {statusMessage && (
        <p className="text-xs text-[#B91C1C]" role="alert">
          {statusMessage}
        </p>
      )}
    </div>
  );
}
