"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

export type TurnstileWidgetStatus =
  | "idle"
  | "loading"
  | "ready"
  | "expired"
  | "error";

interface TurnstileInstance {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: "light" | "dark" | "auto";
      size?: "normal" | "compact" | "flexible";
      language?: string;
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: (errorCode?: string | number) => boolean | void;
    }
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileInstance;
  }
}

const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const SCRIPT_LOAD_TIMEOUT_MS = 15000;

export const TURNSTILE_WAIT_MESSAGE =
  "La vérification anti-robot est encore en cours. Patientez quelques secondes puis cliquez à nouveau sur Envoyer.";

let turnstileScriptPromise: Promise<TurnstileInstance> | null = null;

export function resolveTurnstileSiteKey(siteKey?: string): string {
  for (const candidate of [siteKey, process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY]) {
    const trimmed = candidate?.trim() ?? "";
    if (!trimmed) continue;
    const unquoted =
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
        ? trimmed.slice(1, -1).trim()
        : trimmed;
    if (unquoted) return unquoted;
  }
  return "";
}

export function getTurnstilePreSubmitError(
  siteKey: string | undefined,
  status: TurnstileWidgetStatus,
  token: string | undefined
): string | null {
  if (!resolveTurnstileSiteKey(siteKey) || token?.trim()) {
    return null;
  }
  if (status === "loading") {
    return TURNSTILE_WAIT_MESSAGE;
  }
  if (status === "error" || status === "expired") {
    return "Veuillez relancer et valider la vérification anti-robot avant d'envoyer.";
  }
  return "Veuillez valider la vérification anti-robot avant d'envoyer.";
}

function resolvePageCspNonce(): string {
  const noncedScript =
    document.querySelector<HTMLScriptElement>("script[nonce]");
  if (!noncedScript) return "";
  return noncedScript.nonce || noncedScript.getAttribute("nonce") || "";
}

function loadTurnstileApi(): Promise<TurnstileInstance> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Client only"));
  }
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise<TurnstileInstance>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    const script = existingScript ?? document.createElement("script");
    let settled = false;
    let pollTimer: number | null = null;
    let timeoutTimer: number | null = null;

    const cleanup = () => {
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
    };

    const succeed = () => {
      if (settled || !window.turnstile) return;
      settled = true;
      cleanup();
      resolve(window.turnstile);
    };

    const fail = (reason: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      turnstileScriptPromise = null;
      if (!existingScript && script.parentNode) {
        script.parentNode.removeChild(script);
      }
      reject(new Error(reason));
    };

    const handleLoad = () => {
      if (window.turnstile) {
        succeed();
      }
    };

    const handleError = () => {
      fail("Échec du chargement du script Turnstile.");
    };

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    // Certaines balises préexistantes ont déjà fini de charger avant l'écoute
    pollTimer = window.setInterval(() => {
      if (window.turnstile) {
        succeed();
      }
    }, 120);

    timeoutTimer = window.setTimeout(() => {
      if (window.turnstile) {
        succeed();
      } else {
        fail("Délai dépassé lors du chargement de Turnstile.");
      }
    }, SCRIPT_LOAD_TIMEOUT_MS);

    if (!existingScript) {
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      const nonce = resolvePageCspNonce();
      if (nonce) {
        script.nonce = nonce;
        script.setAttribute("nonce", nonce);
      }
      document.head.appendChild(script);
    } else if (window.turnstile) {
      succeed();
    }
  });

  return turnstileScriptPromise;
}

interface TurnstileActiveWidgetProps {
  siteKey: string;
  onTokenChange: (token: string) => void;
  onStatusChange?: (status: TurnstileWidgetStatus) => void;
  onRetryRequest: () => void;
}

function TurnstileActiveWidget({
  siteKey,
  onTokenChange,
  onStatusChange,
  onRetryRequest,
}: TurnstileActiveWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const onStatusChangeRef = useRef(onStatusChange);
  const autoExpireResetCountRef = useRef(0);

  const [status, setStatus] = useState<TurnstileWidgetStatus>("loading");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);

  const setWidgetStatus = useCallback((next: TurnstileWidgetStatus) => {
    setStatus(next);
    onStatusChangeRef.current?.(next);
  }, []);

  useEffect(() => {
    let cancelled = false;
    autoExpireResetCountRef.current = 0;
    onStatusChangeRef.current?.("loading");

    const mountWidget = (turnstile: TurnstileInstance) => {
      if (cancelled || !containerRef.current) return;
      if (widgetIdRef.current) {
        try {
          turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignorer si déjà retiré du DOM
        }
        widgetIdRef.current = null;
      }

      const availableWidth = containerRef.current.clientWidth || window.innerWidth;
      const widgetSize = availableWidth < 310 ? "compact" : "normal";

      try {
        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: "light",
          size: widgetSize,
          language: "fr",
          callback: (token) => {
            if (cancelled) return;
            autoExpireResetCountRef.current = 0;
            setStatusMessage(null);
            setWidgetStatus("ready");
            onTokenChangeRef.current(token);
          },
          "expired-callback": () => {
            if (cancelled) return;
            onTokenChangeRef.current("");
            if (
              autoExpireResetCountRef.current < 2 &&
              widgetIdRef.current &&
              window.turnstile
            ) {
              autoExpireResetCountRef.current += 1;
              setWidgetStatus("loading");
              setStatusMessage(
                "La vérification a expiré, renouvellement automatique en cours..."
              );
              try {
                window.turnstile.reset(widgetIdRef.current);
                return;
              } catch {
                // Bascule sur l'état expiré manuel si reset échoue
              }
            }
            setWidgetStatus("expired");
            setStatusMessage(
              "Vérification expirée, merci de la valider à nouveau."
            );
          },
          "error-callback": (errorCode) => {
            if (cancelled) return true;
            onTokenChangeRef.current("");
            setWidgetStatus("error");
            const codeSuffix =
              errorCode !== undefined &&
              errorCode !== null &&
              String(errorCode).trim()
                ? ` (code ${String(errorCode).trim()})`
                : "";
            setStatusMessage(
              `Impossible de charger la vérification anti-robot${codeSuffix}. Cliquez sur « Réessayer ».`
            );
            return true;
          },
        });
      } catch {
        if (!cancelled) {
          onTokenChangeRef.current("");
          setWidgetStatus("error");
          setStatusMessage(
            "Impossible d'initialiser la vérification anti-robot. Cliquez sur « Réessayer »."
          );
        }
      }
    };

    loadTurnstileApi()
      .then((turnstile) => {
        if (!cancelled) {
          mountWidget(turnstile);
        }
      })
      .catch(() => {
        if (!cancelled) {
          onTokenChangeRef.current("");
          setWidgetStatus("error");
          setStatusMessage(
            "La vérification anti-robot tarde à se charger. Vérifiez votre connexion puis cliquez sur « Réessayer »."
          );
        }
      });

    return () => {
      cancelled = true;
      onTokenChangeRef.current("");
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignorer si le nœud a déjà été démonté
        }
      }
      widgetIdRef.current = null;
    };
  }, [siteKey, setWidgetStatus]);

  return (
    <div className="max-w-full overflow-x-clip space-y-2">
      <div ref={containerRef} className="min-h-[65px] w-full max-w-full" />
      {status === "loading" && !statusMessage && (
        <p className="text-xs text-[#6B6577]" role="status" aria-live="polite">
          Vérification de sécurité en cours...
        </p>
      )}
      {statusMessage && (
        <p
          className={
            status === "loading"
              ? "text-xs text-[#6B6577]"
              : "text-xs font-medium text-[#B91C1C]"
          }
          role={status === "loading" ? "status" : "alert"}
        >
          {statusMessage}
        </p>
      )}
      {(status === "error" || status === "expired") && (
        <button
          type="button"
          onClick={onRetryRequest}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#D9D1E8] bg-white px-3.5 py-2 text-xs font-medium text-[#2A1650] hover:border-[#6F42B8] hover:text-[#6F42B8] cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Réessayer la vérification</span>
        </button>
      )}
    </div>
  );
}

interface TurnstileWidgetProps {
  siteKey?: string;
  onTokenChange: (token: string) => void;
  resetKey?: number;
  onStatusChange?: (status: TurnstileWidgetStatus) => void;
}

export function TurnstileWidget({
  siteKey,
  onTokenChange,
  resetKey = 0,
  onStatusChange,
}: TurnstileWidgetProps) {
  const resolvedSiteKey = resolveTurnstileSiteKey(siteKey);
  const [manualRetryKey, setManualRetryKey] = useState(0);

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
    <TurnstileActiveWidget
      key={`${resolvedSiteKey}:${resetKey}:${manualRetryKey}`}
      siteKey={resolvedSiteKey}
      onTokenChange={onTokenChange}
      onStatusChange={onStatusChange}
      onRetryRequest={() => setManualRetryKey((prev) => prev + 1)}
    />
  );
}
