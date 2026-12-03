"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ChevronRight,
  Edit3,
  Eye,
  FileDown,
  FolderPlus,
  Maximize2,
  Minimize2,
  Radar,
  Search,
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

interface IntelAgency {
  id: string;
  nameEn: string;
  nameBn?: string | null;
  shortCode?: string | null;
  mygovServiceCount: number;
  mygovIntegrationLabel?: string | null;
  targetProcuringOffice?: string | null;
  ministry?: { nameEn: string; shortCode?: string | null } | null;
  intelligence?: {
    serviceArea?: string | null;
    existingSoftwareBreakdown?: string | null;
    existingSolutionSummary?: string | null;
    proposedSolutionScope?: string | null;
    reusableProductLine?: string | null;
    priorityTier?: string | null;
    digitalMaturity?: string | null;
    realityCheckNotes?: string | null;
    pitchStance: string;
    pitchDo?: string | null;
    pitchDont?: string | null;
  } | null;
}

type QuickChip = "ALL" | "TIER1" | "QUICK_WIN" | "MYGOV_ZERO" | "RESTRICTED";

const INTEL_COLUMNS: ColumnDef[] = [
  { key: "agency", label: "Agency / Organization" },
  { key: "tier", label: "Priority Tier" },
  { key: "stance", label: "Pitch Stance" },
  { key: "mygov", label: "myGov Integration" },
  { key: "productLine", label: "Product Line & Maturity" },
  { key: "scope", label: "Proposed Software Scope" },
  { key: "pitchDont", label: "Pitch Don't (Guardrail)" },
  { key: "realityCheck", label: "2026 Reality Check & Risks" },
  { key: "procuringOffice", label: "Target Procuring Office" },
];

export default function IntelligenceMatrixPage() {
  const { user, loading: authLoading, lang } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chip, setChip] = useState<QuickChip>("ALL");
  const [search, setSearch] = useState("");
  const [compact, setCompact] = useState(true);
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_intelligence",
    INTEL_COLUMNS
  );

  const { data, isLoading } = useQuery({
    queryKey: ["agencies-intelligence"],
    queryFn: () => apiFetch<{ agencies: IntelAgency[] }>("/agencies"),
    enabled: !!user,
  });

  const convertOpp = useMutation({
    mutationFn: (agencyId: string) =>
      apiFetch(`/agencies/${agencyId}/convert-opportunity`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agencies-intelligence"] });
      toast.success("Converted agency scope into a new Qualified Opportunity!");
    },
    onError: (err: Error) => toast.error(err.message || "Conversion failed"),
  });

  const filtered = useMemo(() => {
    const list = (data?.agencies || []).filter((a) => a.intelligence);
    return list.filter((a) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [
          a.nameEn,
          a.shortCode,
          a.intelligence?.proposedSolutionScope,
          a.intelligence?.realityCheckNotes,
          a.intelligence?.reusableProductLine,
          a.targetProcuringOffice,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      const stance = a.intelligence?.pitchStance || "";
      const tier = (a.intelligence?.priorityTier || "").toLowerCase();

      if (chip === "TIER1") return tier.includes("tier 1");
      if (chip === "QUICK_WIN") return stance === "QUICK_WIN" || stance === "HIGH_OPPORTUNITY";
      if (chip === "MYGOV_ZERO") return a.mygovServiceCount === 0;
      if (chip === "RESTRICTED")
        return stance === "DO_NOT_PITCH" || stance === "WATCHLIST" || stance === "REVENUE_ONLY";
      return true;
    });
  }, [data, search, chip]);

  const exportCsv = () => {
    const header = [
      "SL",
      "Code",
      "Agency",
      "Priority Tier",
      "Pitch Stance",
      "myGov Integration",
      "Product Line",
      "Digital Maturity",
      "Proposed Software Scope",
      "Pitch Don't",
      "2026 Reality Check",
      "Target Procuring Office",
    ];
    const rows = filtered.map((a, idx) => [
      idx + 1,
      a.shortCode || "",
      a.nameEn,
      a.intelligence?.priorityTier || "",
      a.intelligence?.pitchStance || "",
      a.mygovIntegrationLabel || `${a.mygovServiceCount} myGov`,
      a.intelligence?.reusableProductLine || "",
      a.intelligence?.digitalMaturity || "",
      a.intelligence?.proposedSolutionScope || "",
      a.intelligence?.pitchDont || "",
      a.intelligence?.realityCheckNotes || "",
      a.targetProcuringOffice || "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `2026_Pitch_Intelligence_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} intelligence rows`);
  };

  if (authLoading || !user) return null;

  const clampClass = compact ? "line-clamp-4" : "whitespace-pre-line";

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 space-y-3.5">
          {/* Header Card */}
          <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Ministries &amp; Agencies</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">2026 Digital Landscape</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Radar className="size-5 text-primary" />
                <h1 className="text-lg font-extrabold tracking-tight text-foreground">
                  2026 Digital Landscape &amp; Pitch Intelligence Matrix
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-extrabold">
                  {filtered.length} agencies
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative w-56">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search scope, Google Forms, ERP..."
                  className="w-full h-9 pl-9 pr-8 rounded-xl bg-muted border border-border/50 focus:border-primary focus:bg-card outline-none text-xs"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    title="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setCompact((v) => !v)}
                className="h-9 px-3 rounded-xl border border-border hover:bg-muted text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                title={compact ? "Expand full cell text" : "Switch to compact view"}
              >
                {compact ? (
                  <Maximize2 className="size-3.5 text-primary" />
                ) : (
                  <Minimize2 className="size-3.5 text-primary" />
                )}
                <span>{compact ? "Expand" : "Compact"}</span>
              </button>

              <ColumnVisibilityMenu
                columns={INTEL_COLUMNS}
                hiddenCols={hiddenCols}
                onToggle={toggle}
                onReset={reset}
              />

              <button
                type="button"
                onClick={exportCsv}
                className="h-9 px-3 rounded-xl border border-border hover:bg-muted text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileDown className="size-3.5 text-emerald-500" />
                <span>Excel</span>
              </button>
            </div>
          </div>

          {/* Quick Filter Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                ["ALL", "All Profiled Agencies"],
                ["TIER1", "Tier 1 — Hot Leads"],
                ["QUICK_WIN", "Quick Wins & High Opp"],
                ["MYGOV_ZERO", "0 myGov Services"],
                ["RESTRICTED", "Watchlist / Do Not Pitch"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setChip(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  chip === key
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* CRIPTON Table View */}
          <div className="bg-card rounded-xl border border-border/80 shadow-xs relative overflow-hidden">
            <div className="h-[3px] bg-gradient-to-r from-primary via-primary-glow to-emerald-500" />
            <div className="overflow-x-auto max-h-[72vh]">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="sticky top-0 z-20">
                  <tr className="bg-slate-100 dark:bg-slate-900 border-b border-border text-[10px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    <th
                      className={`sticky left-0 z-30 bg-slate-100 dark:bg-slate-900 px-3 py-3 border-r border-border/80 w-[124px] min-w-[124px] ${
                        !isVisible("agency")
                          ? "shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]"
                          : ""
                      }`}
                    >
                      SL / Actions
                    </th>
                    {isVisible("agency") && (
                      <th className="sticky left-[124px] z-30 bg-slate-100 dark:bg-slate-900 px-3.5 py-3 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] min-w-[220px]">
                        Agency / Organization
                      </th>
                    )}
                    {isVisible("tier") && (
                      <th className="px-3.5 py-3 border-r border-border/40">Priority Tier</th>
                    )}
                    {isVisible("stance") && (
                      <th className="px-3.5 py-3 border-r border-border/40">Pitch Stance</th>
                    )}
                    {isVisible("mygov") && (
                      <th className="px-3.5 py-3 border-r border-border/40">myGov Integration</th>
                    )}
                    {isVisible("productLine") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[190px]">
                        Product Line &amp; Maturity
                      </th>
                    )}
                    {isVisible("scope") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[280px]">
                        Proposed Software Scope
                      </th>
                    )}
                    {isVisible("pitchDont") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[220px]">
                        Pitch Don&apos;t (Guardrail)
                      </th>
                    )}
                    {isVisible("realityCheck") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[250px]">
                        2026 Reality Check &amp; Risks
                      </th>
                    )}
                    {isVisible("procuringOffice") && (
                      <th className="px-3.5 py-3 min-w-[220px]">Target Procuring Office</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + INTEL_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-12 text-center text-muted-foreground"
                      >
                        Loading intelligence matrix...
                      </td>
                    </tr>
                  )}
                  {!isLoading && filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + INTEL_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-12 text-center text-muted-foreground"
                      >
                        No agencies match your filter.
                      </td>
                    </tr>
                  )}
                  {filtered.map((a, idx) => {
                    const intel = a.intelligence!;
                    const isEven = idx % 2 === 1;
                    const rowBg = isEven
                      ? "bg-slate-50 dark:bg-slate-900"
                      : "bg-white dark:bg-slate-950";
                    const stickyCellBg = `${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800`;
                    const isBlocked = intel.pitchStance === "DO_NOT_PITCH";

                    return (
                      <tr
                        key={a.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 align-top transition-colors`}
                      >
                        <td
                          className={`sticky left-0 z-10 ${stickyCellBg} px-3 py-3 border-r border-border/80 whitespace-nowrap w-[124px] min-w-[124px] transition-colors ${
                            !isVisible("agency")
                              ? "shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]"
                              : ""
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <span className="font-mono font-bold text-muted-foreground w-4">
                              {idx + 1}
                            </span>
                            <Link
                              href={`/agencies/${a.id}`}
                              title="View 360° Dossier"
                              className="size-6 rounded-lg bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 hover:bg-indigo-600 hover:text-white grid place-items-center transition-colors"
                            >
                              <Eye className="size-3" />
                            </Link>
                            <Link
                              href={`/scope-sheet/${a.id}/edit`}
                              title="Edit Intelligence"
                              className="size-6 rounded-lg bg-blue-500/10 text-blue-600 border border-blue-500/20 hover:bg-blue-600 hover:text-white grid place-items-center transition-colors"
                            >
                              <Edit3 className="size-3" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => convertOpp.mutate(a.id)}
                              disabled={convertOpp.isPending}
                              title="Convert to Qualified Opportunity"
                              className="size-6 rounded-lg bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 hover:bg-emerald-600 hover:text-white grid place-items-center transition-colors cursor-pointer"
                            >
                              <FolderPlus className="size-3" />
                            </button>
                          </div>
                        </td>

                        {isVisible("agency") && (
                          <td
                            className={`sticky left-[124px] z-10 ${stickyCellBg} px-3.5 py-3 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] transition-colors`}
                          >
                            <Link
                              href={`/agencies/${a.id}`}
                              className="font-bold text-foreground hover:text-primary transition-colors leading-snug block"
                            >
                              {displayBilingual(a.nameEn, a.nameBn, lang)}
                            </Link>
                            {a.shortCode && (
                              <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono text-[9.5px] font-bold">
                                {a.shortCode}
                              </span>
                            )}
                          </td>
                        )}

                        {isVisible("tier") && (
                          <td className="px-3.5 py-3 border-r border-border/35 whitespace-nowrap">
                            <PriorityTierBadge tier={intel.priorityTier} />
                          </td>
                        )}

                        {isVisible("stance") && (
                          <td className="px-3.5 py-3 border-r border-border/35 whitespace-nowrap">
                            <PitchStanceBadge stance={intel.pitchStance} />
                          </td>
                        )}

                        {isVisible("mygov") && (
                          <td className="px-3.5 py-3 border-r border-border/35 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                a.mygovServiceCount > 0
                                  ? "bg-emerald-500/15 text-emerald-600"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {a.mygovIntegrationLabel || `${a.mygovServiceCount} myGov`}
                            </span>
                          </td>
                        )}

                        {isVisible("productLine") && (
                          <td className="px-3.5 py-3 border-r border-border/35">
                            <div className="font-bold text-primary">
                              {intel.reusableProductLine || "Custom e-Gov Solution"}
                            </div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              {intel.digitalMaturity || "Maturity N/A"}
                            </div>
                          </td>
                        )}

                        {isVisible("scope") && (
                          <td className="px-3.5 py-3 border-r border-border/35 text-foreground/90 leading-relaxed">
                            <div className={clampClass}>{intel.proposedSolutionScope || "—"}</div>
                          </td>
                        )}

                        {isVisible("pitchDont") && (
                          <td
                            className={`px-3.5 py-3 border-r border-border/35 leading-relaxed ${
                              isBlocked
                                ? "text-rose-600 dark:text-rose-400 font-semibold"
                                : "text-amber-700 dark:text-amber-400"
                            }`}
                          >
                            {intel.pitchDont ? (
                              <div className="flex items-start gap-1">
                                <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                                <div className={clampClass}>{intel.pitchDont}</div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                        )}

                        {isVisible("realityCheck") && (
                          <td className="px-3.5 py-3 border-r border-border/35 text-muted-foreground leading-relaxed">
                            <div className={clampClass}>{intel.realityCheckNotes || "—"}</div>
                          </td>
                        )}

                        {isVisible("procuringOffice") && (
                          <td className="px-3.5 py-3 text-muted-foreground leading-relaxed">
                            <div className={clampClass}>{a.targetProcuringOffice || "—"}</div>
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
    </div>
  );
}
