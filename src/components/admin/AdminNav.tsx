"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { BrandLogo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { getSupabaseBrowserAuthClient } from "@/lib/supabase/browser";
import { useAdminSupabaseConfig } from "@/components/admin/AdminSupabaseContext";
import { cn } from "@/lib/utils";

interface AdminNavProps {
  adminEmail: string;
}

const ADMIN_LINKS = [
  { href: "/admin", label: "Candidatures" },
  { href: "/admin/partenaires", label: "Partenaires" },
  { href: "/admin/audit", label: "Journal d'audit" },
] as const;

export function AdminNav({ adminEmail }: AdminNavProps) {
  const supabaseConfig = useAdminSupabaseConfig();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserAuthClient(supabaseConfig);
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="border-b border-[#E5DFF0] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/admin" aria-label="Espace administration CIG">
            <BrandLogo variant="color" layout="horizontal" />
          </Link>

          <nav aria-label="Menu administration" className="flex items-center gap-1">
            {ADMIN_LINKS.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin" || pathname.startsWith("/admin/candidats")
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-[10px] px-3 py-1.5 text-sm font-medium transition-colors",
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
          <span className="hidden sm:inline-block rounded-full border border-[#E5DFF0] bg-[#F6F4FA] px-3 py-1 text-xs font-medium text-[#2A1650]">
            {adminEmail}
          </span>
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Déconnexion</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
