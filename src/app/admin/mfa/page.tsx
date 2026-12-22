"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseBrowserAuthClient } from "@/lib/supabase/browser";
import { useAdminSupabaseConfig } from "@/components/admin/AdminSupabaseContext";

export default function AdminMfaPage() {
  const supabaseConfig = useAdminSupabaseConfig();
  const router = useRouter();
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
        const supabase = getSupabaseBrowserAuthClient(supabaseConfig);
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (cancelled) return;
        if (!user) {
          router.push("/admin/login");
          return;
        }

        const { data: aal } =
          await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        if (cancelled) return;

        if (aal?.currentLevel === "aal2") {
          router.push("/admin");
          return;
        }

        const { data: factorsData, error: listError } =
          await supabase.auth.mfa.listFactors();
        if (cancelled) return;

        if (listError) {
          setErrorMessage("Impossible de charger la configuration MFA.");
          return;
        }

        const verifiedTotp = factorsData?.totp?.find(
          (factor) => factor.status === "verified"
        );

        if (verifiedTotp) {
          setFactorId(verifiedTotp.id);
          return;
        }

        const unverifiedTotp = (factorsData?.all ?? []).filter(
          (factor) =>
            factor.factor_type === "totp" && factor.status !== "verified"
        );
        for (const stale of unverifiedTotp) {
          await supabase.auth.mfa.unenroll({ factorId: stale.id });
        }

        const { data: enrollData, error: enrollError } =
          await supabase.auth.mfa.enroll({
            factorType: "totp",
            friendlyName: "CIG Admin Authenticator",
          });
        if (cancelled) return;

        if (enrollError || !enrollData) {
          setErrorMessage(
            "Impossible d'initialiser la double authentification TOTP."
          );
          return;
        }

        setFactorId(enrollData.id);
        setQrCodeUrl(enrollData.totp.qr_code);
        setSecretKey(enrollData.totp.secret);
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
  }, [router, supabaseConfig]);

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!factorId) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const supabase = getSupabaseBrowserAuthClient(supabaseConfig);
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId,
        code: code.trim(),
      });

      if (error) {
        setErrorMessage(
          "Code invalide ou expiré. Vérifiez votre application d'authentification."
        );
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Erreur lors de la vérification du code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserAuthClient(supabaseConfig);
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F4FA] px-4 py-12">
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
                disabled={submitting || code.length !== 6}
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
                className="w-full text-center text-xs text-[#6B6577] hover:text-[#2A1650] hover:underline cursor-pointer"
              >
                Changer de compte
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
