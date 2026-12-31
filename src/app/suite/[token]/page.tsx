import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import { extractFirstName } from "@/lib/email";
import { lookupValidFollowupByToken } from "@/lib/followups-service";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import { maskSecretToken } from "@/lib/tokens";
import { BrandLogo } from "@/components/brand/Logo";
import { FollowupWizard } from "@/components/forms/FollowupWizard";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Suite de votre dossier",
  description: "Complément d'informations pour les candidatures retenues.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SuiteDossierPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const turnstileSiteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    process.env.TURNSTILE_SITE_KEY ||
    "";

  const lookup = await lookupValidFollowupByToken(token);

  if (!lookup.valid) {
    console.info("[Suite GET] Accès refusé :", maskSecretToken(token));
    return (
      <div className="min-h-dvh flex flex-col bg-[#F6F4FA]">
        <header className="border-b border-[#E6DDF5] bg-white pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
            <Link
              href="/"
              aria-label="Campus Innovation Group — Accueil"
              className="inline-flex min-h-[44px] items-center rounded-lg px-1"
            >
              <BrandLogo variant="color" layout="horizontal" />
            </Link>
          </div>
        </header>

        <main
          id="contenu-principal"
          className="flex-1 flex items-center justify-center px-4 py-12"
        >
          <div className="w-full max-w-lg rounded-[20px] border border-[#E6DDF5] bg-white p-6 sm:p-10 text-center space-y-4">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#991B1B]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-[#2A1650]">
              Lien invalide ou expiré. Écrivez-nous.
            </h1>
            <p className="text-sm text-[#6B6577]">
              Ce lien personnel n&apos;est plus valide ou a déjà été utilisé.
            </p>
            <div className="pt-1 flex justify-center">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#6F42B8] underline break-all"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{siteConfig.contact.email}</span>
              </a>
            </div>
            <div className="pt-2">
              <Button asChild variant="secondary">
                <Link href="/">Retour à l&apos;accueil</Link>
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Enregistrement de la première ouverture sans bloquer l'affichage
  if (!lookup.followup.opened_at) {
    try {
      const supabase = getSupabaseServiceClient();
      await supabase
        .from("application_followups")
        .update({ opened_at: new Date().toISOString() })
        .eq("id", lookup.followup.id)
        .is("opened_at", null);
    } catch {
      console.error("[Suite GET] Échec mise à jour opened_at.");
    }
  }

  const firstName = extractFirstName(lookup.application.full_name);

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F4FA]">
      <header className="border-b border-[#E6DDF5] bg-white pt-[env(safe-area-inset-top)]">
        <a
          href="#contenu-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#6F42B8] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
        >
          Aller au contenu principal
        </a>
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            aria-label="Campus Innovation Group — Accueil"
            className="inline-flex min-h-[44px] items-center rounded-lg px-1"
          >
            <BrandLogo variant="color" layout="horizontal" />
          </Link>
        </div>
      </header>

      <main id="contenu-principal" className="flex-1 py-6 sm:py-10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FollowupWizard
            token={token}
            firstName={firstName}
            requiresPresence={lookup.flags.requiresPresence}
            requiresFellow={lookup.flags.requiresFellow}
            turnstileSiteKey={turnstileSiteKey}
          />
        </div>
      </main>
    </div>
  );
}
