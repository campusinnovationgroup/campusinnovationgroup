"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function AdminMfaForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/admin";

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMfaState() {
      try {
        const response = await fetch("/api/admin/auth/mfa", {
          method: "GET",
          cache: "no-store",
        });

        if (cancelled) return;

        if (response.status === 401 || response.status === 403) {
          router.push("/admin/login");
          return;
        }

        const payload = (await response.json()) as {
          ok?: boolean;
          alreadyVerified?: boolean;
          factorId?: string;
          qrCodeUrl?: string;
          secretKey?: string;
          error?: string;
        };

        if (!response.ok || !payload.ok) {
          setErrorMessage(
            payload.error ?? "Impossible de charger la configuration MFA."
          );
          return;
        }

        if (payload.alreadyVerified) {
          router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
          return;
        }

        setFactorId(payload.factorId ?? null);
        setQrCodeUrl(payload.qrCodeUrl ?? null);
        setSecretKey(payload.secretKey ?? null);
      } catch {
        if (!cancelled) {
          setErrorMessage("Erreur lors de l'initialisation MFA.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMfaState();
    return () => {
      cancelled = true;
    };
  }, [router, nextPath]);

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!factorId) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/admin/auth/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          factorId,
          code: code.trim(),
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setErrorMessage(
          payload.error ??
            "Code invalide ou expiré. Vérifiez votre application d'authentification."
        );
        return;
      }

      const target =
        nextPath.startsWith("/admin") && !nextPath.startsWith("//")
          ? nextPath
          : "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setErrorMessage("Erreur lors de la vérification du code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center bg-[#F6F4FA] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <BrandLogo variant="color" layout="stacked" />
        </div>

        <div className="rounded-[18px] border border-[#E6DDF5] bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Double authentification requise</span>
          </div>

          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#2A1650]">
            {qrCodeUrl
              ? "Configurer votre application MFA"
              : "Saisir le code à 6 chiffres"}
          </h1>

          {loading ? (
            <div className="flex items-center justify-center py-10 text-sm text-[#6B6577]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Chargement...</span>
            </div>
          ) : (
            <form onSubmit={handleVerify} className="mt-5 space-y-5">
              {qrCodeUrl && (
                <div className="space-y-3 rounded-[14px] border border-[#E5DFF0] bg-[#FBF9FE] p-4 text-center">
                  <p className="text-xs leading-relaxed text-[#6B6577]">
                    Scannez ce QR code avec Google Authenticator, Authy ou votre
                    gestionnaire de mots de passe, puis saisissez le code généré.
                  </p>
                  <div className="flex justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrCodeUrl}
                      alt="QR code d'activation MFA TOTP"
                      width={176}
                      height={176}
                      className="h-44 w-44 rounded-lg border border-[#E5DFF0] bg-white p-2"
                    />
                  </div>
                  {secretKey && (
                    <div className="text-xs text-[#6B6577]">
                      <span>Clé manuelle : </span>
                      <code className="break-all rounded bg-white px-2 py-0.5 font-mono text-[#2A1650]">
                        {secretKey}
                      </code>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="mfa-code">Code de vérification (6 chiffres)</Label>
                <Input
                  id="mfa-code"
                  type="text"
                  inputMode="numeric"
                  enterKeyHint="done"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="text-center font-mono text-lg tracking-[0.35em]"
                />
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
                >
                  {errorMessage}
                </p>
              )}

              <Button
                type="submit"
                disabled={submitting || code.length !== 6 || !factorId}
                className="w-full"
                size="lg"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Vérification...</span>
                  </>
                ) : (
                  <span>Valider et accéder à /admin</span>
                )}
              </Button>

              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[44px] w-full text-center text-xs font-medium text-[#6B6577] hover:text-[#2A1650] hover:underline cursor-pointer"
              >
                Changer de compte
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function AdminMfaPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#F6F4FA]" />}>
      <AdminMfaForm />
    </Suspense>
  );
}
