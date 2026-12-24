"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AdminNavProps {
  adminEmail: string;
}

const ADMIN_LINKS = [
  { href: "/admin", label: "Candidatures" },
  { href: "/admin/partenaires", label: "Mentors & Partenaires" },
  { href: "/admin/audit", label: "Journal d'audit" },
] as const;

export function AdminNav({ adminEmail }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <header className="border-b border-[#E5DFF0] bg-white pt-[env(safe-area-inset-top)]">
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#6F42B8] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        Aller au contenu principal
      </a>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 min-w-0">
          <Link
            href="/admin"
            aria-label="Espace administration CIG"
            className="inline-flex min-h-[44px] items-center rounded-lg px-1"
          >
            <BrandLogo variant="color" layout="horizontal" />
          </Link>

          <nav
            aria-label="Menu administration"
            className="flex flex-wrap items-center gap-2"
          >
            {ADMIN_LINKS.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin" ||
                    pathname.startsWith("/admin/candidats")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-h-[44px] items-center rounded-[10px] px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#6F42B8] text-white"
                      : "text-[#2A1650] hover:bg-[#F6F4FA]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline-block max-w-[240px] truncate rounded-full border border-[#E5DFF0] bg-[#F6F4FA] px-3 py-1.5 text-xs font-medium text-[#2A1650]">
            {adminEmail}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Déconnexion</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
