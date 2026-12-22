import React from "react";
import type { Metadata } from "next";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { AdminSupabaseProvider } from "@/components/admin/AdminSupabaseContext";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { url, anonKey } = getSupabasePublicConfig();

  return (
    <AdminSupabaseProvider url={url} anonKey={anonKey}>
      {children}
    </AdminSupabaseProvider>
  );
}
