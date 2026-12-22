"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseBrowserAuthClient } from "@/lib/supabase/browser";
import { useAdminSupabaseConfig } from "@/components/admin/AdminSupabaseContext";

function AdminLoginForm() {
  const supabaseConfig = useAdminSupabaseConfig();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(
    reason === "expired"
      ? "Votre session a expiré pour votre sécurité. Veuillez vous reconnecter."
      : reason === "unauthorized"
        ? "Ce compte n'est pas autorisé à accéder à l'espace d'administration."
        : null
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const supabase = getSupabaseBrowserAuthClient(supabaseConfig);
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage("Identifiants incorrects ou compte non activé.");
        return;
      }

      const { data: aal } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

      if (aal?.currentLevel === "aal2") {
        router.push("/admin");
      } else {
        router.push("/admin/mfa");
      }
      router.refresh();
    } catch {
      setErrorMessage("Connexion impossible. Vérifiez la configuration Supabase.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F6F4FA] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link href="/" aria-label="Campus Innovation Group — Accueil">
            <BrandLogo variant="color" layout="stacked" />
          </Link>
        </div>

        <div className="rounded-[18px] border border-[#E6DDF5] bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6F42B8]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Espace privé</span>
          </div>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-[#2A1650]">
            Connexion administrateur
          </h1>
          <p className="mt-1 text-sm text-[#6B6577]">
            Accès réservé aux comptes autorisés avec authentification à deux
            facteurs (MFA).
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Adresse e-mail</Label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Mot de passe</Label>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Connexion...</span>
                </>
              ) : (
                <span>Continuer</span>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F4FA]" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
