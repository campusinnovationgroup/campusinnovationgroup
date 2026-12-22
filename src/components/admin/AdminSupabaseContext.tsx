"use client";

import React, { createContext, useContext } from "react";
import type { SupabaseBrowserConfig } from "@/lib/supabase/browser";

const AdminSupabaseContext = createContext<SupabaseBrowserConfig>({});

export function AdminSupabaseProvider({
  url,
  anonKey,
  children,
}: {
  url: string;
  anonKey: string;
  children: React.ReactNode;
}) {
  return (
    <AdminSupabaseContext.Provider value={{ url, anonKey }}>
      {children}
    </AdminSupabaseContext.Provider>
  );
}

export function useAdminSupabaseConfig(): SupabaseBrowserConfig {
  return useContext(AdminSupabaseContext);
}
