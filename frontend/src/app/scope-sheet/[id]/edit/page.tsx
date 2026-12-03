"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { ScopeEntryForm } from "@/components/agencies/ScopeEntryForm";
import { useAuth } from "@/components/providers";

export default function EditScopeEntryPage() {
  const params = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <div className="p-4 md:p-5 lg:p-6 max-w-6xl w-full mx-auto">
          <ScopeEntryForm agencyId={params.id} backHref="/scope-sheet" />
        </div>
      </main>
    </div>
  );
}
