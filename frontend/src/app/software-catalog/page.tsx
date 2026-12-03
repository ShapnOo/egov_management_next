"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Cpu, ExternalLink, Layers, Plus, Search, X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface CatalogResponse {
  softwareCatalog: {
    id: string;
    name: string;
    category: string;
    vendorName?: string | null;
    isModernizationSignal: boolean;
    _count: { agencyLinks: number };
  }[];
  referenceSources: {
    id: string;
    refCode: string;
    agencyOrPlatform: string;
    solutionVerified: string;
    directUrl?: string | null;
    verificationType?: string | null;
    bdNotes?: string | null;
  }[];
  productPitchLines: {
    id: string;
    name: string;
    targetAgencies?: string | null;
    coreModules?: string | null;
    govtComplianceHooks?: string | null;
    pitchStrategy?: string | null;
  }[];
}

export default function SoftwareCatalogPage() {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const [isRefModalOpen, setIsRefModalOpen] = useState(false);
  const [isPitchModalOpen, setIsPitchModalOpen] = useState(false);

  // Reference Form
  const [refCode, setRefCode] = useState("");
  const [agencyOrPlatform, setAgencyOrPlatform] = useState("");
  const [solutionVerified, setSolutionVerified] = useState("");
  const [directUrl, setDirectUrl] = useState("");
  const [verificationType, setVerificationType] = useState("Agency Portal");
  const [bdNotes, setBdNotes] = useState("");

  // Pitch Line Form
  const [pitchName, setPitchName] = useState("");
  const [targetAgencies, setTargetAgencies] = useState("");
  const [coreModules, setCoreModules] = useState("");
  const [govtHooks, setGovtHooks] = useState("");
  const [pitchStrategy, setPitchStrategy] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["software-catalog", q],
    queryFn: () =>
      apiFetch<CatalogResponse>(
        `/catalog${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`,
      ),
    enabled: !!user,
  });

  const createRef = useMutation({
    mutationFn: () =>
      apiFetch("/catalog/references", {
        method: "POST",
        body: JSON.stringify({
          refCode,
          agencyOrPlatform,
          solutionVerified,
          directUrl: directUrl || null,
          verificationType: verificationType || null,
          bdNotes: bdNotes || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["software-catalog"] });
      setIsRefModalOpen(false);
      setRefCode("");
      setAgencyOrPlatform("");
      setSolutionVerified("");
      setDirectUrl("");
      setBdNotes("");
    },
  });

  const createPitch = useMutation({
    mutationFn: () =>
      apiFetch("/catalog/pitch-lines", {
        method: "POST",
        body: JSON.stringify({
          name: pitchName,
          targetAgencies: targetAgencies || null,
          coreModules: coreModules || null,
          govtComplianceHooks: govtHooks || null,
          pitchStrategy: pitchStrategy || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["software-catalog"] });
      setIsPitchModalOpen(false);
      setPitchName("");
      setTargetAgencies("");
      setCoreModules("");
      setGovtHooks("");
      setPitchStrategy("");
    },
  });

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 space-y-4">
          <div className="bg-card rounded-lg border border-border/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Ministries &amp; Agencies</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Software Catalog &amp; Sources</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Cpu className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Govt. Software Catalog, Product Lines &amp; Verified Sources
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative w-60">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search REF-01, D-Nothi..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => setIsPitchModalOpen(true)}
                className="h-9 px-3 rounded-xl border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="size-3.5 text-primary" />
                Product Line
              </button>
              <button
                type="button"
                onClick={() => setIsRefModalOpen(true)}
                className="h-9 px-3.5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="size-3.5" />
                Add Reference
              </button>
            </div>
          </div>

          {/* Reusable Product Pitch Matrix */}
          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="p-4 border-b border-border/50">
              <h2 className="text-[13px] font-bold text-foreground">
                Reusable Product Pitch Matrix
              </h2>
              <p className="text-xs text-muted-foreground">
                Core reusable modules &amp; mandatory compliance hooks
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border">
                    <th className="px-4 py-3">Product Line</th>
                    <th className="px-4 py-3">Target Agencies</th>
                    <th className="px-4 py-3">Core Modules</th>
                    <th className="px-4 py-3">Mandatory Govt Hooks</th>
                    <th className="px-4 py-3">Pitch Strategy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {(data?.productPitchLines || []).map((pl, idx) => (
                    <tr
                      key={pl.id}
                      className={`${
                        idx % 2 === 0 ? "bg-white dark:bg-slate-950" : "bg-slate-50 dark:bg-slate-900"
                      } hover:bg-slate-100/70 dark:hover:bg-slate-800/70 align-top transition-colors`}
                    >
                      <td className="px-4 py-3 font-extrabold text-foreground min-w-[180px]">
                        {pl.name}
                      </td>
                      <td className="px-4 py-3 font-bold text-primary min-w-[140px]">
                        {pl.targetAgencies || "—"}
                      </td>
                      <td className="px-4 py-3 whitespace-pre-line text-[11px] min-w-[220px]">
                        {pl.coreModules || "—"}
                      </td>
                      <td className="px-4 py-3 whitespace-pre-line text-[11px] min-w-[200px]">
                        {pl.govtComplianceHooks || "—"}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-muted-foreground min-w-[220px]">
                        {pl.pitchStrategy || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verified Reference Directory Table */}
          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="p-4 border-b border-border/50">
              <h2 className="text-[13px] font-bold text-foreground">
                Verified Source Directory ({data?.referenceSources.length || 0} Entries)
              </h2>
              <p className="text-xs text-muted-foreground">
                Direct portal &amp; e-Service URLs for pre-sales verification
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border">
                    <th className="px-4 py-3">Ref ID</th>
                    <th className="px-4 py-3">Agency / Platform</th>
                    <th className="px-4 py-3">Verified System</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">BD Pre-Sales Notes</th>
                    <th className="px-4 py-3">URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                        Loading verified directory...
                      </td>
                    </tr>
                  )}
                  {(data?.referenceSources || []).map((ref, idx) => (
                    <tr
                      key={ref.id}
                      className={`${
                        idx % 2 === 0 ? "bg-white dark:bg-slate-950" : "bg-slate-50 dark:bg-slate-900"
                      } hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                    >
                      <td className="px-4 py-2.5 font-mono font-bold text-primary whitespace-nowrap">
                        {ref.refCode}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-foreground">
                        {ref.agencyOrPlatform}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">{ref.solutionVerified}</td>
                      <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                        {ref.verificationType || "—"}
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-muted-foreground max-w-[300px]">
                        {ref.bdNotes || "—"}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {ref.directUrl ? (
                          <a
                            href={
                              ref.directUrl.startsWith("http")
                                ? ref.directUrl
                                : `https://${ref.directUrl}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-primary font-bold hover:underline"
                          >
                            <span>Open</span>
                            <ExternalLink className="size-3" />
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Add Reference Source Modal */}
      {isRefModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Add Verified Reference Source</span>
              <button
                type="button"
                onClick={() => setIsRefModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createRef.mutate();
              }}
              className="p-5 space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Ref ID *
                  </label>
                  <input
                    required
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value)}
                    placeholder="REF-24"
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Verification Type
                  </label>
                  <input
                    value={verificationType}
                    onChange={(e) => setVerificationType(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Agency / Platform *
                </label>
                <input
                  required
                  value={agencyOrPlatform}
                  onChange={(e) => setAgencyOrPlatform(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Verified System *
                </label>
                <input
                  required
                  value={solutionVerified}
                  onChange={(e) => setSolutionVerified(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Direct URL
                </label>
                <input
                  value={directUrl}
                  onChange={(e) => setDirectUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  BD Pre-Sales Notes
                </label>
                <textarea
                  rows={2}
                  value={bdNotes}
                  onChange={(e) => setBdNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRefModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-border font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createRef.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground font-bold cursor-pointer"
                >
                  Save Reference
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Product Pitch Line Modal */}
      {isPitchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Add Reusable Product Pitch Line</span>
              <button
                type="button"
                onClick={() => setIsPitchModalOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createPitch.mutate();
              }}
              className="p-5 space-y-3 text-xs"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Product Line Name *
                </label>
                <input
                  required
                  value={pitchName}
                  onChange={(e) => setPitchName(e.target.value)}
                  placeholder="e.g. 6. AI Analytics & Media Monitoring"
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Target Agencies
                </label>
                <input
                  value={targetAgencies}
                  onChange={(e) => setTargetAgencies(e.target.value)}
                  placeholder="PID, PIB, BTV..."
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Core Reusable Modules
                </label>
                <textarea
                  rows={2}
                  value={coreModules}
                  onChange={(e) => setCoreModules(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Mandatory Compliance &amp; Govt. Hooks
                </label>
                <input
                  value={govtHooks}
                  onChange={(e) => setGovtHooks(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Pitch Strategy &amp; Value Proposition
                </label>
                <textarea
                  rows={2}
                  value={pitchStrategy}
                  onChange={(e) => setPitchStrategy(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPitchModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-border font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createPitch.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground font-bold cursor-pointer"
                >
                  Save Product Line
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
