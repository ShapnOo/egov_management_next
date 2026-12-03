"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  Edit3,
  ExternalLink,
  Eye,
  FileDown,
  FileSpreadsheet,
  Maximize2,
  Minimize2,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";
import { PriorityTierBadge } from "@/components/agencies/AgencyBadges";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

const SCOPE_COLUMNS: ColumnDef[] = [
  { key: "agency", label: "Agency / Organization" },
  { key: "status", label: "Status" },
  { key: "urls", label: "Official Portal & Key URLs" },
  { key: "serviceArea", label: "Service Area (Core Operations)" },
  { key: "existingSolution", label: "Existing Solution (Deep Web Audit)" },
  { key: "references", label: "Verified Sources & References" },
  { key: "proposedScope", label: "Proposed Solution / Software Scope" },
  { key: "productLine", label: "Reusable Product Line" },
  { key: "priorityTier", label: "Priority Tier" },
  { key: "mygov", label: "myGov Integration" },
  { key: "digitalMaturity", label: "Digital Maturity" },
  { key: "fundingSignal", label: "Funding Signal & Budget Context" },
  { key: "procurementPath", label: "Procurement Path" },
  { key: "mandatoryIntegrations", label: "Mandatory Govt. Integrations" },
  { key: "realityCheck", label: "2026 Reality Check & Risks" },
  { key: "procuringOffice", label: "Target IT / Procuring Office" },
];

interface ScopeRow {
  id: string;
  nameEn: string;
  shortCode?: string | null;
  statusLabel?: string | null;
  portalUrl?: string | null;
  allPortalUrls?: string | null;
  mygovIntegrationLabel?: string | null;
  mygovServiceCount?: number;
  targetProcuringOffice?: string | null;
  intelligence?: {
    serviceArea?: string | null;
    existingSolutionSummary?: string | null;
    verifiedReferences?: string | null;
    proposedSolutionScope?: string | null;
    reusableProductLine?: string | null;
    priorityTier?: string | null;
    digitalMaturity?: string | null;
    fundingSignal?: string | null;
    procurementPath?: string | null;
    mandatoryIntegrations?: string | null;
    realityCheckNotes?: string | null;
  } | null;
}

function UrlList({ raw }: { raw?: string | null }) {
  if (!raw) return <span className="text-muted-foreground">—</span>;
  const urls = raw
    .split(/[\n,]+/)
    .map((u) => u.trim())
    .filter((u) => u.startsWith("http"));
  if (urls.length === 0) return <span className="whitespace-pre-line">{raw}</span>;
  return (
    <div className="flex flex-col gap-1">
      {urls.map((u) => (
        <a
          key={u}
          href={u}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline font-semibold break-all"
        >
          <span>{u.replace(/^https?:\/\//, "")}</span>
          <ExternalLink className="size-2.5 shrink-0 opacity-70" />
        </a>
      ))}
    </div>
  );
}

function IntegrationChips({ raw }: { raw?: string | null }) {
  if (!raw) return <span className="text-muted-foreground">—</span>;
  const items = raw
    .split(/[,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <span
          key={item}
          className="px-1.5 py-0.5 rounded-md bg-muted border border-border/60 text-[10px] font-semibold text-foreground/85"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export default function ScopeSheetPage() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [compact, setCompact] = useState(true);
  const [tierFilter, setTierFilter] = useState("ALL");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_scope_sheet",
    SCOPE_COLUMNS
  );

  const { data, isLoading } = useQuery({
    queryKey: ["scope-sheet-agencies"],
    queryFn: () => apiFetch<{ agencies: ScopeRow[] }>("/agencies"),
    enabled: !!user,
  });

  const rows = useMemo(() => {
    const list = data?.agencies || [];
    return list.filter((r) => {
      if (tierFilter !== "ALL") {
        const tier = (r.intelligence?.priorityTier || "").toLowerCase();
        if (!tier.includes(tierFilter.toLowerCase())) return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return [
        r.nameEn,
        r.shortCode,
        r.statusLabel,
        r.allPortalUrls,
        r.targetProcuringOffice,
        r.intelligence?.serviceArea,
        r.intelligence?.proposedSolutionScope,
        r.intelligence?.reusableProductLine,
        r.intelligence?.realityCheckNotes,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [data, search, tierFilter]);

  const exportCsv = () => {
    const header = [
      "SL",
      "Agency / Organization",
      "Status",
      "Official Portal & Key URLs",
      "Service Area (Core Operations)",
      "Existing Solution (Deep Web Audit — Nothing Missed)",
      "Existing Solution References & Verified Sources",
      "Proposed Solution / Software Scope",
      "Reusable Product Line",
      "Priority Tier",
      "myGov Integration",
      "Digital Maturity",
      "Funding Signal & Budget Context",
      "Procurement Path",
      "Mandatory Govt. Integrations",
      "2026 Reality Check & Risks",
      "Target IT / Procuring Office",
    ];
    const csvRows = rows.map((r, i) => [
      String(i + 1),
      r.nameEn,
      r.statusLabel || "",
      r.allPortalUrls || r.portalUrl || "",
      r.intelligence?.serviceArea || "",
      r.intelligence?.existingSolutionSummary || "",
      r.intelligence?.verifiedReferences || "",
      r.intelligence?.proposedSolutionScope || "",
      r.intelligence?.reusableProductLine || "",
      r.intelligence?.priorityTier || "",
      r.mygovIntegrationLabel || "",
      r.intelligence?.digitalMaturity || "",
      r.intelligence?.fundingSignal || "",
      r.intelligence?.procurementPath || "",
      r.intelligence?.mandatoryIntegrations || "",
      r.intelligence?.realityCheckNotes || "",
      r.targetProcuringOffice || "",
    ]);
    const csv = [header, ...csvRows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Agency_Software_Scope_Sheet_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} rows to CSV`);
  };

  if (authLoading || !user) return null;

  const clampClass = compact ? "line-clamp-4" : "whitespace-pre-line";

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 space-y-3.5">
          {/* CRIPTON Header Bar */}
          <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Agency Software Scope Sheet</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="size-2.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
                <FileSpreadsheet className="size-4.5 text-primary" />
                <h1 className="text-lg font-extrabold tracking-tight">
                  Agency Software Scope — Master Sheet
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-extrabold">
                  {rows.length} rows
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={tierFilter}
                onChange={(e) => setTierFilter(e.target.value)}
                className="h-9 px-2.5 rounded-xl bg-muted border border-border/50 text-xs font-semibold outline-none"
              >
                <option value="ALL">All Tiers</option>
                <option value="Tier 1">Tier 1 — Hot</option>
                <option value="Tier 2">Tier 2 — Warm</option>
                <option value="Tier 3">Tier 3 — Watchlist</option>
              </select>

              <div className="relative w-52">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search any column..."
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
                columns={SCOPE_COLUMNS}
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

              <Link
                href="/scope-sheet/new"
                className="h-9 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="size-4" />
                <span>Add Entry</span>
              </Link>
            </div>
          </div>

          {/* CRIPTON-Styled 16-Column Data Grid */}
          <div className="bg-card rounded-xl border border-border/80 shadow-xs relative overflow-hidden">
            <div className="h-[3px] bg-gradient-to-r from-primary/20 via-primary/60 to-info/30" />
            <div className="overflow-x-auto max-h-[75vh]">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead className="sticky top-0 z-20">
                  <tr className="bg-slate-100 dark:bg-slate-900 border-b border-border text-[10px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    <th
                      className={`sticky left-0 z-30 bg-slate-100 dark:bg-slate-900 px-3 py-3 border-r border-border/80 w-[98px] min-w-[98px] ${
                        !isVisible("agency")
                          ? "shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]"
                          : ""
                      }`}
                    >
                      SL / Actions
                    </th>
                    {isVisible("agency") && (
                      <th className="sticky left-[98px] z-30 bg-slate-100 dark:bg-slate-900 px-3.5 py-3 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] min-w-[220px]">
                        Agency / Organization
                      </th>
                    )}
                    {isVisible("status") && (
                      <th className="px-3.5 py-3 border-r border-border/40">Status</th>
                    )}
                    {isVisible("urls") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[190px]">
                        Official Portal &amp; Key URLs
                      </th>
                    )}
                    {isVisible("serviceArea") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[240px]">
                        Service Area (Core Operations)
                      </th>
                    )}
                    {isVisible("existingSolution") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[270px]">
                        Existing Solution (Deep Web Audit)
                      </th>
                    )}
                    {isVisible("references") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[230px]">
                        Verified Sources &amp; References
                      </th>
                    )}
                    {isVisible("proposedScope") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[270px]">
                        Proposed Solution / Software Scope
                      </th>
                    )}
                    {isVisible("productLine") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[180px]">
                        Reusable Product Line
                      </th>
                    )}
                    {isVisible("priorityTier") && (
                      <th className="px-3.5 py-3 border-r border-border/40">Priority Tier</th>
                    )}
                    {isVisible("mygov") && (
                      <th className="px-3.5 py-3 border-r border-border/40">myGov Integration</th>
                    )}
                    {isVisible("digitalMaturity") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[160px]">
                        Digital Maturity
                      </th>
                    )}
                    {isVisible("fundingSignal") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[210px]">
                        Funding Signal &amp; Budget Context
                      </th>
                    )}
                    {isVisible("procurementPath") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[190px]">
                        Procurement Path
                      </th>
                    )}
                    {isVisible("mandatoryIntegrations") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[200px]">
                        Mandatory Govt. Integrations
                      </th>
                    )}
                    {isVisible("realityCheck") && (
                      <th className="px-3.5 py-3 border-r border-border/40 min-w-[250px]">
                        2026 Reality Check &amp; Risks
                      </th>
                    )}
                    {isVisible("procuringOffice") && (
                      <th className="px-3.5 py-3 min-w-[220px]">Target IT / Procuring Office</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + SCOPE_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-12 text-center text-muted-foreground"
                      >
                        Loading master sheet...
                      </td>
                    </tr>
                  )}
                  {rows.map((r, idx) => {
                    const isEven = idx % 2 === 1;
                    const rowBg = isEven
                      ? "bg-slate-50 dark:bg-slate-900"
                      : "bg-white dark:bg-slate-950";
                    const stickyCellBg = `${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800`;
                    const mygovCount = r.mygovServiceCount ?? 0;

                    return (
                      <tr
                        key={r.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 align-top transition-colors`}
                      >
                        <td
                          className={`sticky left-0 z-10 ${stickyCellBg} px-3 py-3 border-r border-border/80 whitespace-nowrap w-[98px] min-w-[98px] transition-colors ${
                            !isVisible("agency")
                              ? "shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]"
                              : ""
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-muted-foreground w-4">
                              {idx + 1}
                            </span>
                            <Link
                              href={`/scope-sheet/${r.id}/edit`}
                              className="size-6 rounded-lg bg-blue-500/10 text-blue-600 border border-blue-500/20 hover:bg-blue-600 hover:text-white grid place-items-center transition-colors"
                              title="Edit row"
                            >
                              <Edit3 className="size-3" />
                            </Link>
                            <Link
                              href={`/agencies/${r.id}`}
                              className="size-6 rounded-lg bg-indigo-500/10 text-indigo-600 border border-indigo-500/20 hover:bg-indigo-600 hover:text-white grid place-items-center transition-colors"
                              title="View 360° Dossier"
                            >
                              <Eye className="size-3" />
                            </Link>
                          </div>
                        </td>

                        {isVisible("agency") && (
                          <td
                            className={`sticky left-[98px] z-10 ${stickyCellBg} px-3.5 py-3 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] transition-colors`}
                          >
                            <Link
                              href={`/agencies/${r.id}`}
                              className="font-bold text-foreground hover:text-primary transition-colors leading-snug block"
                            >
                              {r.nameEn}
                            </Link>
                            {r.shortCode && (
                              <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono text-[9.5px] font-bold">
                                {r.shortCode}
                              </span>
                            )}
                          </td>
                        )}

                        {isVisible("status") && (
                          <td className="px-3.5 py-3 border-r border-border/35 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${
                                (r.statusLabel || "Active Agency").toLowerCase().includes("active")
                                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                                  : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                              }`}
                            >
                              {r.statusLabel || "Active Agency"}
                            </span>
                          </td>
                        )}

                        {isVisible("urls") && (
                          <td className="px-3.5 py-3 border-r border-border/35">
                            <UrlList raw={r.allPortalUrls || r.portalUrl} />
                          </td>
                        )}

                        {isVisible("serviceArea") && (
                          <td className="px-3.5 py-3 border-r border-border/35 text-foreground/85 leading-relaxed">
                            <div className={clampClass}>{r.intelligence?.serviceArea || "—"}</div>
                          </td>
                        )}

                        {isVisible("existingSolution") && (
                          <td className="px-3.5 py-3 border-r border-border/35 text-foreground/85 leading-relaxed">
                            <div className={clampClass}>
                              {r.intelligence?.existingSolutionSummary || "—"}
                            </div>
                          </td>
                        )}

                        {isVisible("references") && (
                          <td className="px-3.5 py-3 border-r border-border/35 text-muted-foreground leading-relaxed">
                            <div className={clampClass}>
                              {r.intelligence?.verifiedReferences || "—"}
                            </div>
                          </td>
                        )}

                        {isVisible("proposedScope") && (
                          <td className="px-3.5 py-3 border-r border-border/35 font-medium text-foreground leading-relaxed">
                            <div className={clampClass}>
                              {r.intelligence?.proposedSolutionScope || "—"}
                            </div>
                          </td>
                        )}

                        {isVisible("productLine") && (
                          <td className="px-3.5 py-3 border-r border-border/35">
                            {r.intelligence?.reusableProductLine ? (
                              <span className="inline-block px-2 py-1 rounded-lg bg-primary/8 text-primary font-bold text-[10px]">
                                {r.intelligence.reusableProductLine}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}

                        {isVisible("priorityTier") && (
                          <td className="px-3.5 py-3 border-r border-border/35 whitespace-nowrap">
                            <PriorityTierBadge tier={r.intelligence?.priorityTier} />
                          </td>
                        )}

                        {isVisible("mygov") && (
                          <td className="px-3.5 py-3 border-r border-border/35 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                mygovCount > 0
                                  ? "bg-emerald-500/15 text-emerald-600"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {r.mygovIntegrationLabel || "—"}
                            </span>
                          </td>
                        )}

                        {isVisible("digitalMaturity") && (
                          <td className="px-3.5 py-3 border-r border-border/35 text-muted-foreground">
                            {r.intelligence?.digitalMaturity || "—"}
                          </td>
                        )}

                        {isVisible("fundingSignal") && (
                          <td className="px-3.5 py-3 border-r border-border/35 leading-relaxed">
                            <div className={clampClass}>{r.intelligence?.fundingSignal || "—"}</div>
                          </td>
                        )}

                        {isVisible("procurementPath") && (
                          <td className="px-3.5 py-3 border-r border-border/35 leading-relaxed">
                            <div className={clampClass}>{r.intelligence?.procurementPath || "—"}</div>
                          </td>
                        )}

                        {isVisible("mandatoryIntegrations") && (
                          <td className="px-3.5 py-3 border-r border-border/35">
                            <IntegrationChips raw={r.intelligence?.mandatoryIntegrations} />
                          </td>
                        )}

                        {isVisible("realityCheck") && (
                          <td className="px-3.5 py-3 border-r border-border/35 leading-relaxed">
                            <div className={clampClass}>
                              {r.intelligence?.realityCheckNotes || "—"}
                            </div>
                          </td>
                        )}

                        {isVisible("procuringOffice") && (
                          <td className="px-3.5 py-3 text-muted-foreground leading-relaxed">
                            <div className={clampClass}>{r.targetProcuringOffice || "—"}</div>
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
