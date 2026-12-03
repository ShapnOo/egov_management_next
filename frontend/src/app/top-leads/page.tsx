"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Edit3,
  FileDown,
  Flame,
  Plus,
  Search,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

interface TopLeadRow {
  id: string;
  opportunityCode: string;
  titleEn: string;
  stage: string;
  priority: string;
  rankOrder?: number | null;
  estimatedBudgetLakh?: string | null;
  whyNowTrigger?: string | null;
  recommendedFirstStep?: string | null;
  pitchAngle?: string | null;
  agency: {
    id: string;
    nameEn: string;
    shortCode?: string | null;
    intelligence?: {
      priorityTier?: string | null;
      pitchStance?: string | null;
      pitchDo?: string | null;
      pitchDont?: string | null;
    } | null;
  };
  ownerEmployee?: { nameEn: string } | null;
}

const TOP_LEAD_COLUMNS: ColumnDef[] = [
  { key: "rank", label: "Rank / Code" },
  { key: "agency", label: "Agency" },
  { key: "lead", label: "Target Software Lead" },
  { key: "stance", label: "Pitch Stance" },
  { key: "whyNow", label: "Why Now Trigger" },
  { key: "pitchDo", label: "Pitch Do / Angle" },
  { key: "pitchDont", label: "Pitch Don't (Guardrail)" },
  { key: "firstStep", label: "Recommended First Step" },
  { key: "owner", label: "Lead Owner" },
];

export default function TopLeadsPage() {
  const { user, loading: authLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_top_leads",
    TOP_LEAD_COLUMNS
  );

  const { data, isLoading } = useQuery({
    queryKey: ["top-leads-action-plan"],
    queryFn: () => apiFetch<{ opportunities: TopLeadRow[] }>("/opportunities"),
    enabled: !!user,
  });

  const rows = useMemo(() => {
    const all = data?.opportunities || [];
    const ranked = all
      .filter((o) => o.rankOrder != null || o.priority === "CRITICAL" || o.priority === "HIGH")
      .sort((a, b) => (a.rankOrder ?? 999) - (b.rankOrder ?? 999));

    if (!q.trim()) return ranked;
    const needle = q.toLowerCase();
    return ranked.filter((o) =>
      [
        o.opportunityCode,
        o.titleEn,
        o.agency.nameEn,
        o.agency.shortCode,
        o.whyNowTrigger,
        o.recommendedFirstStep,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle))
    );
  }, [data, q]);

  const exportCsv = () => {
    const header = [
      "Rank",
      "Code",
      "Agency",
      "Target Software Lead",
      "Pitch Stance",
      "Why Now Trigger",
      "Pitch Do",
      "Pitch Don't",
      "Recommended First Step",
      "Lead Owner",
    ];
    const csvRows = rows.map((o, idx) => [
      o.rankOrder ?? idx + 1,
      o.opportunityCode,
      o.agency.shortCode || o.agency.nameEn,
      o.titleEn,
      o.agency.intelligence?.pitchStance || o.priority,
      o.whyNowTrigger || "",
      o.agency.intelligence?.pitchDo || o.pitchAngle || "",
      o.agency.intelligence?.pitchDont || "",
      o.recommendedFirstStep || "",
      o.ownerEmployee?.nameEn || "Unassigned",
    ]);
    const csv = [header, ...csvRows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Action_Plan_Top_Leads_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 space-y-4">
          <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Projects &amp; Pipeline</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Action Plan &amp; Top Leads</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Flame className="size-5 text-amber-500" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Action Plan — Top Ranked Leads ({rows.length})
                </h1>
              </div>
            </div>

            <Link
              href="/opportunities/new"
              className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="size-4" />
              <span>Add Lead</span>
            </Link>
          </div>

          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-amber-500 via-primary to-emerald-500" />
            <div className="p-4 border-b border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ColumnVisibilityMenu
                  columns={TOP_LEAD_COLUMNS}
                  hiddenCols={hiddenCols}
                  onToggle={toggle}
                  onReset={reset}
                />
                <button
                  type="button"
                  onClick={exportCsv}
                  className="h-9 px-3 rounded-xl border border-border hover:bg-muted text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="size-3.5 text-emerald-500" />
                  <span>Excel / CSV</span>
                </button>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search lead, agency, trigger..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border whitespace-nowrap">
                    <th className="px-3 py-3 text-center w-[74px] sticky left-0 z-10 bg-slate-100 dark:bg-slate-900 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]">
                      SL / Edit
                    </th>
                    {isVisible("rank") && <th className="px-4 py-3">Rank / Code</th>}
                    {isVisible("agency") && <th className="px-4 py-3">Agency</th>}
                    {isVisible("lead") && <th className="px-4 py-3 min-w-[240px]">Target Software Lead</th>}
                    {isVisible("stance") && <th className="px-4 py-3">Pitch Stance</th>}
                    {isVisible("whyNow") && <th className="px-4 py-3 min-w-[230px]">Why Now Trigger</th>}
                    {isVisible("pitchDo") && <th className="px-4 py-3 min-w-[230px]">Pitch Do / Angle</th>}
                    {isVisible("pitchDont") && (
                      <th className="px-4 py-3 min-w-[220px]">Pitch Don&apos;t (Guardrail)</th>
                    )}
                    {isVisible("firstStep") && (
                      <th className="px-4 py-3 min-w-[220px]">Recommended First Step</th>
                    )}
                    {isVisible("owner") && <th className="px-4 py-3">Lead Owner</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + TOP_LEAD_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        Loading top leads...
                      </td>
                    </tr>
                  )}
                  {!isLoading && rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + TOP_LEAD_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        No ranked leads found.
                      </td>
                    </tr>
                  )}
                  {rows.map((o, idx) => {
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-white dark:bg-slate-950"
                        : "bg-slate-50 dark:bg-slate-900";
                    return (
                      <tr
                        key={o.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 align-top transition-colors`}
                      >
                        <td
                          className={`px-3 py-3 text-center sticky left-0 z-10 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] ${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors`}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="text-[11px] font-mono text-muted-foreground">
                              {idx + 1}
                            </span>
                            <Link
                              href={`/opportunities/${o.id}/edit`}
                              title="Edit Lead"
                              className="size-6 rounded bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center justify-center transition-colors"
                            >
                              <Edit3 className="size-3" />
                            </Link>
                          </div>
                        </td>
                        {isVisible("rank") && (
                          <td className="px-4 py-3 font-mono font-bold text-primary whitespace-nowrap">
                            {o.rankOrder ? `#${o.rankOrder} · ` : ""}
                            {o.opportunityCode}
                          </td>
                        )}
                        {isVisible("agency") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <Link
                              href={`/agencies/${o.agency.id}`}
                              className="font-bold text-primary hover:underline"
                            >
                              {o.agency.shortCode || o.agency.nameEn}
                            </Link>
                          </td>
                        )}
                        {isVisible("lead") && (
                          <td className="px-4 py-3 font-bold text-foreground">{o.titleEn}</td>
                        )}
                        {isVisible("stance") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                              {o.agency.intelligence?.pitchStance || o.priority}
                            </span>
                          </td>
                        )}
                        {isVisible("whyNow") && (
                          <td className="px-4 py-3 text-foreground/85 leading-relaxed">
                            {o.whyNowTrigger || "—"}
                          </td>
                        )}
                        {isVisible("pitchDo") && (
                          <td className="px-4 py-3 text-emerald-700 dark:text-emerald-400 leading-relaxed">
                            {(o.agency.intelligence?.pitchDo || o.pitchAngle) ? (
                              <span className="inline-flex items-start gap-1">
                                <CheckCircle2 className="size-3.5 shrink-0 mt-0.5" />
                                <span>{o.agency.intelligence?.pitchDo || o.pitchAngle}</span>
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}
                        {isVisible("pitchDont") && (
                          <td className="px-4 py-3 text-rose-600 dark:text-rose-400 leading-relaxed">
                            {o.agency.intelligence?.pitchDont ? (
                              <span className="inline-flex items-start gap-1">
                                <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                                <span>{o.agency.intelligence.pitchDont}</span>
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}
                        {isVisible("firstStep") && (
                          <td className="px-4 py-3 text-foreground/85 leading-relaxed">
                            {o.recommendedFirstStep || "—"}
                          </td>
                        )}
                        {isVisible("owner") && (
                          <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                            {o.ownerEmployee?.nameEn || "Unassigned"}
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
