"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Edit3,
  ExternalLink,
  Eye,
  FileDown,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";
import {
  displayBilingual,
  PitchStanceBadge,
  PriorityTierBadge,
} from "@/components/agencies/AgencyBadges";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

const AGENCY_COLUMNS: ColumnDef[] = [
  { key: "code", label: "Code" },
  { key: "agency", label: "Agency / Organization" },
  { key: "ministry", label: "Ministry" },
  { key: "tier", label: "Priority Tier" },
  { key: "stance", label: "Pitch Stance" },
  { key: "mygov", label: "myGov" },
  { key: "maturity", label: "Maturity" },
  { key: "counts", label: "Opps / DPPs" },
  { key: "procuringOffice", label: "Target Procuring Office" },
];

interface MinistryOption {
  id: string;
  nameEn: string;
  nameBn?: string | null;
  shortCode?: string | null;
}

export interface AgencyListRow {
  id: string;
  nameEn: string;
  nameBn?: string | null;
  shortCode?: string | null;
  entityType: string;
  statusLabel?: string | null;
  portalUrl?: string | null;
  mygovServiceCount: number;
  mygovIntegrationLabel?: string | null;
  targetProcuringOffice?: string | null;
  ministry?: MinistryOption | null;
  intelligence?: {
    pitchStance: string;
    riskLevel: string;
    priorityTier?: string | null;
    digitalMaturity?: string | null;
    reusableProductLine?: string | null;
  } | null;
  _count: {
    contacts: number;
    motherProjects: number;
    opportunities: number;
  };
}

export default function AgenciesDirectoryPage() {
  const { user, loading: authLoading, lang } = useAuth();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFilterCollapsed, setIsFilterCollapsed] = useState(false);

  // Filters
  const [q, setQ] = useState("");
  const [ministryId, setMinistryId] = useState("ALL");
  const [pitchStance, setPitchStance] = useState("ALL");
  const [priorityTier, setPriorityTier] = useState("ALL");
  const [mygovZero, setMygovZero] = useState(false);
  const toast = useToast();
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_agencies",
    AGENCY_COLUMNS
  );

  // Add Agency Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newNameEn, setNewNameEn] = useState("");
  const [newNameBn, setNewNameBn] = useState("");
  const [newShortCode, setNewShortCode] = useState("");
  const [newMinistryId, setNewMinistryId] = useState("");
  const [newPortalUrl, setNewPortalUrl] = useState("");
  const [newProcuringOffice, setNewProcuringOffice] = useState("");

  const { data: minData } = useQuery({
    queryKey: ["ministries-list"],
    queryFn: () => apiFetch<{ ministries: MinistryOption[] }>("/ministries"),
    enabled: !!user,
  });

  const queryParams = useMemo(() => {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (ministryId !== "ALL") sp.set("ministryId", ministryId);
    if (pitchStance !== "ALL") sp.set("pitchStance", pitchStance);
    if (priorityTier !== "ALL") sp.set("priorityTier", priorityTier);
    if (mygovZero) sp.set("mygovZero", "true");
    return sp.toString();
  }, [q, ministryId, pitchStance, priorityTier, mygovZero]);

  const { data: agencyData, isLoading } = useQuery({
    queryKey: ["agencies", queryParams],
    queryFn: () => apiFetch<{ agencies: AgencyListRow[] }>(`/agencies?${queryParams}`),
    enabled: !!user,
  });

  const createAgency = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch("/agencies", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agencies"] });
      setIsAddOpen(false);
      setNewNameEn("");
      setNewNameBn("");
      setNewShortCode("");
      setNewPortalUrl("");
      setNewProcuringOffice("");
    },
  });

  const agencies = agencyData?.agencies || [];
  const activeFilterCount = [
    q.trim() !== "",
    ministryId !== "ALL",
    pitchStance !== "ALL",
    priorityTier !== "ALL",
    mygovZero,
  ].filter(Boolean).length;

  const exportCsv = () => {
    const header = [
      "Short Code",
      "Agency Name (EN)",
      "Agency Name (BN)",
      "Ministry",
      "Priority Tier",
      "Pitch Stance",
      "myGov Services",
      "Digital Maturity",
      "Target Procuring Office",
    ];
    const rows = agencies.map((a) => [
      a.shortCode || "",
      a.nameEn,
      a.nameBn || "",
      a.ministry?.nameEn || "",
      a.intelligence?.priorityTier || "",
      a.intelligence?.pitchStance || "",
      String(a.mygovServiceCount),
      a.intelligence?.digitalMaturity || "",
      a.targetProcuringOffice || "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `egov_agencies_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 space-y-4">
          {/* Page Header Card (CRIPTON Style) */}
          <div className="bg-card rounded-lg border border-border/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Ministries &amp; Agencies</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Directory</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="size-2.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Ministry &amp; Agency Directory
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="bg-card border border-border/70 rounded-lg px-3 py-2 flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Agencies:
                </span>
                <span className="text-xs font-extrabold text-foreground">{agencies.length}</span>
              </div>
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2 flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Quick Win / Hot:
                </span>
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                  {
                    agencies.filter(
                      (a) =>
                        a.intelligence?.pitchStance === "QUICK_WIN" ||
                        a.intelligence?.pitchStance === "HIGH_OPPORTUNITY",
                    ).length
                  }
                </span>
              </div>
              <Link
                href="/scope-sheet/new"
                className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs hover:opacity-95 transition-all flex items-center gap-1.5"
              >
                <Plus className="size-4" />
                Add Agency
              </Link>
            </div>
          </div>

          {/* Collapsible Advanced Search Filters */}
          <div className="bg-card rounded-lg border border-border/80 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-primary/10 via-primary/45 to-primary/10" />
            <div className="flex items-center justify-between px-5 py-3 border-b border-border/40 bg-muted/10">
              <button
                type="button"
                onClick={() => setIsFilterCollapsed((v) => !v)}
                className="flex items-center gap-2.5 text-xs font-semibold text-foreground/90 hover:text-primary transition-colors cursor-pointer"
              >
                <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <SlidersHorizontal className="size-3.5" />
                </div>
                <span>Advanced Search Filters</span>
                {activeFilterCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-primary text-primary-foreground">
                    {activeFilterCount} active
                  </span>
                )}
                <ChevronDown
                  className={`size-3.5 text-muted-foreground transition-transform duration-300 ${
                    isFilterCollapsed ? "-rotate-90" : ""
                  }`}
                />
              </button>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setMinistryId("ALL");
                    setPitchStance("ALL");
                    setPriorityTier("ALL");
                    setMygovZero(false);
                  }}
                  className="text-[10px] font-bold text-rose-500 hover:underline cursor-pointer"
                >
                  Clear All Filters
                </button>
              )}
            </div>

            {!isFilterCollapsed && (
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/75">
                    Search Name / Code
                  </label>
                  <div className="relative">
                    <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="BTV, মৎস্য, DFP..."
                      className="w-full h-9.5 pl-9 pr-3 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/75">
                    Ministry / Division
                  </label>
                  <select
                    value={ministryId}
                    onChange={(e) => setMinistryId(e.target.value)}
                    className="w-full h-9.5 px-3 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs font-medium"
                  >
                    <option value="ALL">All Ministries</option>
                    {(minData?.ministries || []).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.shortCode ? `[${m.shortCode}] ` : ""}
                        {m.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/75">
                    Priority Tier
                  </label>
                  <select
                    value={priorityTier}
                    onChange={(e) => setPriorityTier(e.target.value)}
                    className="w-full h-9.5 px-3 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs font-medium"
                  >
                    <option value="ALL">All Tiers</option>
                    <option value="Tier 1">Tier 1 — Hot</option>
                    <option value="Tier 2">Tier 2 — Warm</option>
                    <option value="Tier 3">Tier 3 — Watchlist</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/75">
                    2026 Pitch Stance
                  </label>
                  <select
                    value={pitchStance}
                    onChange={(e) => setPitchStance(e.target.value)}
                    className="w-full h-9.5 px-3 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs font-medium"
                  >
                    <option value="ALL">All Stances</option>
                    <option value="QUICK_WIN">Quick Win</option>
                    <option value="HIGH_OPPORTUNITY">High Opportunity</option>
                    <option value="POLICY_TAILWIND">Policy Tailwind</option>
                    <option value="REVENUE_ONLY">Revenue Pitch Only</option>
                    <option value="WATCHLIST">Watchlist</option>
                    <option value="DO_NOT_PITCH">Do Not Pitch</option>
                  </select>
                </div>

                <div className="space-y-1.5 flex flex-col justify-end">
                  <label className="flex items-center gap-2 h-9.5 px-3 rounded-xl bg-muted border border-border/40 cursor-pointer text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={mygovZero}
                      onChange={(e) => setMygovZero(e.target.checked)}
                      className="rounded border-border text-primary"
                    />
                    <span>0 myGov Services Only</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Data Grid Card */}
          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="flex items-center justify-between p-4 border-b border-border/40 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <ColumnVisibilityMenu
                  columns={AGENCY_COLUMNS}
                  hiddenCols={hiddenCols}
                  onToggle={toggle}
                  onReset={reset}
                />
                <button
                  type="button"
                  onClick={() => {
                    exportCsv();
                    toast.success(`Exported ${agencies.length} agencies`);
                  }}
                  className="h-9 px-3 rounded-xl border border-border hover:bg-muted text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="size-3.5 text-emerald-500" />
                  <span>Excel / CSV</span>
                </button>
              </div>
              <span className="text-[11px] font-semibold text-muted-foreground">
                Click any agency to open 360° Dossier or Edit
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs whitespace-nowrap">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border">
                    <th className="sticky left-0 bg-slate-100 dark:bg-slate-900 px-3 py-3 z-20 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]">
                      SL / Actions
                    </th>
                    {isVisible("code") && <th className="px-3 py-3">Code</th>}
                    {isVisible("agency") && <th className="px-3 py-3">Agency / Organization</th>}
                    {isVisible("ministry") && <th className="px-3 py-3">Ministry</th>}
                    {isVisible("tier") && <th className="px-3 py-3">Priority Tier</th>}
                    {isVisible("stance") && <th className="px-3 py-3">Pitch Stance</th>}
                    {isVisible("mygov") && <th className="px-3 py-3">myGov</th>}
                    {isVisible("maturity") && <th className="px-3 py-3">Maturity</th>}
                    {isVisible("counts") && <th className="px-3 py-3">Opps / DPPs</th>}
                    {isVisible("procuringOffice") && (
                      <th className="px-3 py-3">Target Procuring Office</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + AGENCY_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        Loading agencies from PostgreSQL...
                      </td>
                    </tr>
                  )}
                  {!isLoading && agencies.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + AGENCY_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        No agencies match your filters.
                      </td>
                    </tr>
                  )}
                  {agencies.map((a, idx) => {
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-white dark:bg-slate-950"
                        : "bg-slate-50 dark:bg-slate-900";
                    return (
                      <tr
                        key={a.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                      >
                        <td
                          className={`sticky left-0 ${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800 px-3 py-2.5 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] z-10 transition-colors`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-mono text-muted-foreground w-4">
                              {idx + 1}
                            </span>
                            <Link
                              href={`/agencies/${a.id}`}
                              className="size-6 rounded-lg bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 hover:bg-indigo-500 hover:text-white transition flex items-center justify-center"
                              title="Open 360° Agency Dossier"
                            >
                              <Eye className="size-3" />
                            </Link>
                            <Link
                              href={`/scope-sheet/${a.id}/edit`}
                              className="size-6 rounded-lg bg-blue-500/10 text-blue-600 border border-blue-500/20 hover:bg-blue-600 hover:text-white transition flex items-center justify-center"
                              title="Edit Agency Scope"
                            >
                              <Edit3 className="size-3" />
                            </Link>
                            {a.portalUrl && (
                              <a
                                href={a.portalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="size-6 rounded-lg bg-sky-500/10 text-sky-600 border border-sky-500/20 hover:bg-sky-500 hover:text-white transition flex items-center justify-center"
                                title="Open Official Portal"
                              >
                                <ExternalLink className="size-3" />
                              </a>
                            )}
                          </div>
                        </td>
                        {isVisible("code") && (
                          <td className="px-3 py-2.5 font-mono font-bold text-primary">
                            {a.shortCode || "—"}
                          </td>
                        )}
                        {isVisible("agency") && (
                          <td className="px-3 py-2.5">
                            <Link
                              href={`/agencies/${a.id}`}
                              className="font-bold text-foreground hover:text-primary transition-colors"
                            >
                              {displayBilingual(a.nameEn, a.nameBn, lang)}
                            </Link>
                            {a.statusLabel && a.statusLabel !== "Active Agency" && (
                              <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 text-[9px] font-bold">
                                {a.statusLabel}
                              </span>
                            )}
                          </td>
                        )}
                        {isVisible("ministry") && (
                          <td className="px-3 py-2.5 text-muted-foreground">
                            {a.ministry?.shortCode || a.ministry?.nameEn || "—"}
                          </td>
                        )}
                        {isVisible("tier") && (
                          <td className="px-3 py-2.5">
                            <PriorityTierBadge tier={a.intelligence?.priorityTier} />
                          </td>
                        )}
                        {isVisible("stance") && (
                          <td className="px-3 py-2.5">
                            <PitchStanceBadge stance={a.intelligence?.pitchStance} />
                          </td>
                        )}
                        {isVisible("mygov") && (
                          <td className="px-3 py-2.5">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                a.mygovServiceCount > 0
                                  ? "bg-emerald-500/15 text-emerald-600"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {a.mygovIntegrationLabel || `${a.mygovServiceCount} Services`}
                            </span>
                          </td>
                        )}
                        {isVisible("maturity") && (
                          <td className="px-3 py-2.5 text-[11px] text-muted-foreground">
                            {a.intelligence?.digitalMaturity || "—"}
                          </td>
                        )}
                        {isVisible("counts") && (
                          <td className="px-3 py-2.5 text-[11px] font-semibold">
                            <span className="text-primary">{a._count.opportunities} Opps</span>
                            <span className="text-muted-foreground">
                              {" "}
                              · {a._count.motherProjects} DPPs
                            </span>
                          </td>
                        )}
                        {isVisible("procuringOffice") && (
                          <td className="px-3 py-2.5 text-[11px] text-muted-foreground max-w-[260px] truncate">
                            {a.targetProcuringOffice || "—"}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Add Agency Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Building2 className="size-4 text-primary" />
                <span>Add New Government Agency</span>
              </div>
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
                createAgency.mutate({
                  nameEn: newNameEn,
                  nameBn: newNameBn || null,
                  shortCode: newShortCode || null,
                  ministryId: newMinistryId || null,
                  portalUrl: newPortalUrl || null,
                  targetProcuringOffice: newProcuringOffice || null,
                });
              }}
              className="p-5 space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Agency Name (English) *
                  </label>
                  <input
                    required
                    value={newNameEn}
                    onChange={(e) => setNewNameEn(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Short Code
                  </label>
                  <input
                    value={newShortCode}
                    onChange={(e) => setNewShortCode(e.target.value)}
                    placeholder="e.g. DFP"
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Agency Name (বাংলা)
                </label>
                <input
                  value={newNameBn}
                  onChange={(e) => setNewNameBn(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Parent Ministry
                </label>
                <select
                  value={newMinistryId}
                  onChange={(e) => setNewMinistryId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                >
                  <option value="">-- Select Ministry --</option>
                  {(minData?.ministries || []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Official Portal URL
                </label>
                <input
                  value={newPortalUrl}
                  onChange={(e) => setNewPortalUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Target IT / Procuring Office
                </label>
                <input
                  value={newProcuringOffice}
                  onChange={(e) => setNewProcuringOffice(e.target.value)}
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
                  disabled={createAgency.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                >
                  {createAgency.isPending ? "Saving..." : "Create Agency"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
