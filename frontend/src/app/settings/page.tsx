"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Plus, Settings, X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";

interface MinistryRow {
  id: string;
  nameEn: string;
  nameBn?: string | null;
  shortCode?: string | null;
  fyBudgetCrore?: string | null;
  portalUrl?: string | null;
  _count: { agencies: number };
}

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [nameEn, setNameEn] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [shortCode, setShortCode] = useState("");
  const [portalUrl, setPortalUrl] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["ministries-master"],
    queryFn: () => apiFetch<{ ministries: MinistryRow[] }>("/ministries"),
    enabled: !!user,
  });

  const createMinistry = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch("/ministries", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ministries-master"] });
      setIsAddOpen(false);
      setNameEn("");
      setNameBn("");
      setShortCode("");
      setPortalUrl("");
      toast.success("Ministry added");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to add ministry"),
  });

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 space-y-4">
          <div className="bg-card rounded-lg border border-border/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Administration</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Master Lookups</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Settings className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Master Lookups &amp; Ministries Setup
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="size-4" />
              Add Ministry
            </button>
          </div>

          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border">
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Ministry / Division (EN)</th>
                    <th className="px-4 py-3">Ministry (বাংলা)</th>
                    <th className="px-4 py-3">Agencies</th>
                    <th className="px-4 py-3">Portal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        Loading ministries...
                      </td>
                    </tr>
                  )}
                  {(data?.ministries || []).map((m, idx) => (
                    <tr
                      key={m.id}
                      className={`${
                        idx % 2 === 0 ? "bg-white dark:bg-slate-950" : "bg-slate-50 dark:bg-slate-900"
                      } hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                    >
                      <td className="px-4 py-2.5 font-mono font-bold text-primary">
                        {m.shortCode || "—"}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-foreground">{m.nameEn}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{m.nameBn || "—"}</td>
                      <td className="px-4 py-2.5 font-bold">{m._count.agencies}</td>
                      <td className="px-4 py-2.5 text-primary">{m.portalUrl || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Add Ministry / Division</span>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMinistry.mutate({
                  nameEn,
                  nameBn: nameBn || null,
                  shortCode: shortCode || null,
                  portalUrl: portalUrl || null,
                });
              }}
              className="p-5 space-y-3"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Ministry Name (EN) *
                </label>
                <input
                  required
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Short Code
                  </label>
                  <input
                    value={shortCode}
                    onChange={(e) => setShortCode(e.target.value)}
                    placeholder="e.g. MOE"
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Portal URL
                  </label>
                  <input
                    value={portalUrl}
                    onChange={(e) => setPortalUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Ministry Name (বাংলা)
                </label>
                <input
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="h-9 px-4 rounded-lg border border-border text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMinistry.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                >
                  Save Ministry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
