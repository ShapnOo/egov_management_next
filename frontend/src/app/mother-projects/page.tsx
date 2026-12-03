"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  ChevronRight,
  Edit3,
  FileDown,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";
import { QuickCopyButton } from "@/components/ui/QuickCopy";
import { displayBilingual } from "@/components/agencies/AgencyBadges";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

const MOTHER_PROJECT_COLUMNS: ColumnDef[] = [
  { key: "adpCode", label: "ADP Code" },
  { key: "title", label: "Mother Project Title" },
  { key: "agency", label: "Agency" },
  { key: "total", label: "Total (L)" },
  { key: "gob", label: "GoB (L)" },
  { key: "pa", label: "PA (L)" },
  { key: "software", label: "Software (L)" },
  { key: "status", label: "Status" },
];

interface MotherProjectRow {
  id: string;
  adpProjectCode?: string | null;
  titleBn: string;
  titleEn?: string | null;
  revisionLabel?: string | null;
  totalCostLakh?: string | null;
  gobCostLakh?: string | null;
  paCostLakh?: string | null;
  softwareAllocationLakh?: string | null;
  fiscalYear?: string | null;
  status: string;
  agency?: {
    id: string;
    nameEn: string;
    nameBn?: string | null;
    shortCode?: string | null;
    ministry?: { nameEn: string; shortCode?: string | null } | null;
  } | null;
  _count: { opportunities: number };
}

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

export default function MotherProjectsPage() {
  const { user, loading: authLoading, lang } = useAuth();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_mother_projects",
    MOTHER_PROJECT_COLUMNS
  );
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form state
  const [adpCode, setAdpCode] = useState("");
  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [gobCost, setGobCost] = useState("");
  const [paCost, setPaCost] = useState("");
  const [softwareCost, setSoftwareCost] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["mother-projects", q, statusFilter],
    queryFn: () => {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (statusFilter !== "ALL") sp.set("status", statusFilter);
      return apiFetch<{ motherProjects: MotherProjectRow[] }>(`/mother-projects?${sp.toString()}`);
    },
    enabled: !!user,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-options"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch("/mother-projects", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mother-projects"] });
      setIsAddOpen(false);
      setAdpCode("");
      setTitleBn("");
      setTitleEn("");
      setTotalCost("");
      setGobCost("");
      setPaCost("");
      setSoftwareCost("");
    },
  });

  const rows = data?.motherProjects || [];

  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => {
        acc.total += Number(r.totalCostLakh || 0);
        acc.gob += Number(r.gobCostLakh || 0);
        acc.pa += Number(r.paCostLakh || 0);
        acc.sw += Number(r.softwareAllocationLakh || 0);
        return acc;
      },
      { total: 0, gob: 0, pa: 0, sw: 0 },
    );
  }, [rows]);

  const exportCsv = () => {
    const header = [
      "ADP Code",
      "Title (BN)",
      "Title (EN)",
      "Agency",
      "Total (Lakh)",
      "GoB (Lakh)",
      "PA (Lakh)",
      "Software (Lakh)",
      "Status",
    ];
    const csvRows = rows.map((r) => [
      r.adpProjectCode || "",
      r.titleBn,
      r.titleEn || "",
      r.agency?.nameEn || "",
      r.totalCostLakh || "0",
      r.gobCostLakh || "0",
      r.paCostLakh || "0",
      r.softwareAllocationLakh || "0",
      r.status,
    ]);
    const csv = [header, ...csvRows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mother_projects_adp_${new Date().toISOString().slice(0, 10)}.csv`;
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
          {/* Header Card */}
          <div className="bg-card rounded-lg border border-border/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Projects &amp; Pipeline</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Mother Projects (ADP / DPP)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Mother Projects (ADP / DPP) Registry
                </h1>
              </div>
            </div>

            <Link
              href="/mother-projects/new"
              className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="size-4" />
              Add Mother Project
            </Link>
          </div>

          {/* Budget Rollup Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-card border border-border/70 rounded-xl p-3.5">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground">
                Total Mother Cost
              </div>
              <div className="text-lg font-extrabold text-foreground mt-1">
                ৳ {totals.total.toLocaleString()} L
              </div>
            </div>
            <div className="bg-card border border-border/70 rounded-xl p-3.5">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground">
                GoB Funding
              </div>
              <div className="text-lg font-extrabold text-primary mt-1">
                ৳ {totals.gob.toLocaleString()} L
              </div>
            </div>
            <div className="bg-card border border-border/70 rounded-xl p-3.5">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-muted-foreground">
                PA (Project Aid)
              </div>
              <div className="text-lg font-extrabold text-amber-600 mt-1">
                ৳ {totals.pa.toLocaleString()} L
              </div>
            </div>
            <div className="bg-emerald-500/8 border border-emerald-500/25 rounded-xl p-3.5">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-emerald-600">
                Software Allocation Pool
              </div>
              <div className="text-lg font-extrabold text-emerald-600 mt-1">
                ৳ {totals.sw.toLocaleString()} L
              </div>
            </div>
          </div>

          {/* Data Grid Card */}
          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="p-4 border-b border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ColumnVisibilityMenu
                  columns={MOTHER_PROJECT_COLUMNS}
                  hiddenCols={hiddenCols}
                  onToggle={toggle}
                  onReset={reset}
                />
                <button
                  type="button"
                  onClick={exportCsv}
                  className="h-8.5 px-3 rounded-lg border border-border/60 hover:bg-muted text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="size-3.5 text-emerald-500" />
                  <span>Excel / CSV</span>
                </button>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-8.5 px-3 rounded-lg bg-muted border border-border/40 text-xs font-semibold outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PROPOSED_DPP">Proposed DPP</option>
                  <option value="APPROVED">Approved</option>
                  <option value="ONGOING">Ongoing</option>
                  <option value="REVISED">Revised</option>
                </select>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search ADP code (224310500) or title..."
                  className="w-full h-8.5 pl-9 pr-3 rounded-lg bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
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
                    {isVisible("adpCode") && <th className="px-4 py-3">ADP Code</th>}
                    {isVisible("title") && <th className="px-4 py-3">Mother Project Title</th>}
                    {isVisible("agency") && <th className="px-4 py-3">Agency</th>}
                    {isVisible("total") && <th className="px-4 py-3 text-right">Total (L)</th>}
                    {isVisible("gob") && <th className="px-4 py-3 text-right">GoB (L)</th>}
                    {isVisible("pa") && <th className="px-4 py-3 text-right">PA (L)</th>}
                    {isVisible("software") && <th className="px-4 py-3 text-right">Software (L)</th>}
                    {isVisible("status") && <th className="px-4 py-3">Status</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + MOTHER_PROJECT_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        Loading ADP/DPP projects...
                      </td>
                    </tr>
                  )}
                  {!isLoading && rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + MOTHER_PROJECT_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        No mother projects found.
                      </td>
                    </tr>
                  )}
                  {rows.map((r, idx) => {
                    const total = Number(r.totalCostLakh || 0);
                    const sw = Number(r.softwareAllocationLakh || 0);
                    const pct = total > 0 ? ((sw / total) * 100).toFixed(2) : "0.00";
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-white dark:bg-slate-950"
                        : "bg-slate-50 dark:bg-slate-900";
                    return (
                      <tr
                        key={r.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                      >
                        <td
                          className={`px-3 py-3 text-center sticky left-0 z-10 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] ${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors`}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="text-[11px] font-mono text-muted-foreground">
                              {idx + 1}
                            </span>
                            <Link
                              href={`/mother-projects/${r.id}/edit`}
                              title="Edit Mother Project"
                              className="size-6 rounded bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center justify-center transition-colors"
                            >
                              <Edit3 className="size-3" />
                            </Link>
                          </div>
                        </td>
                        {isVisible("adpCode") && (
                          <td className="px-4 py-3 font-mono font-bold text-primary whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <span>{r.adpProjectCode || "—"}</span>
                              <QuickCopyButton value={r.adpProjectCode} label="ADP Code" />
                            </div>
                          </td>
                        )}
                        {isVisible("title") && (
                          <td className="px-4 py-3 max-w-[360px]">
                            <div className="font-bold text-foreground leading-snug">
                              {displayBilingual(r.titleEn || r.titleBn, r.titleBn, lang)}
                            </div>
                            {r.revisionLabel && (
                              <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-muted text-[9.5px] font-semibold text-muted-foreground">
                                {r.revisionLabel}
                              </span>
                            )}
                          </td>
                        )}
                        {isVisible("agency") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            {r.agency ? (
                              <Link
                                href={`/agencies/${r.agency.id}`}
                                className="font-semibold text-primary hover:underline"
                              >
                                {r.agency.shortCode || r.agency.nameEn}
                              </Link>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}
                        {isVisible("total") && (
                          <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                            ৳ {total.toLocaleString()}
                          </td>
                        )}
                        {isVisible("gob") && (
                          <td className="px-4 py-3 text-right text-muted-foreground whitespace-nowrap">
                            ৳ {Number(r.gobCostLakh || 0).toLocaleString()}
                          </td>
                        )}
                        {isVisible("pa") && (
                          <td className="px-4 py-3 text-right text-muted-foreground whitespace-nowrap">
                            ৳ {Number(r.paCostLakh || 0).toLocaleString()}
                          </td>
                        )}
                        {isVisible("software") && (
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                              ৳ {sw.toLocaleString()}
                            </span>
                            <span className="block text-[9.5px] text-muted-foreground">{pct}%</span>
                          </td>
                        )}
                        {isVisible("status") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[9.5px] font-bold">
                              {r.status}
                            </span>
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

      {/* Add Mother Project Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Add Mother Project (ADP / DPP)</span>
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
                createMutation.mutate({
                  adpProjectCode: adpCode || null,
                  titleBn,
                  titleEn: titleEn || null,
                  agencyId: agencyId || null,
                  totalCostLakh: totalCost ? Number(totalCost) : null,
                  gobCostLakh: gobCost ? Number(gobCost) : null,
                  paCostLakh: paCost ? Number(paCost) : null,
                  softwareAllocationLakh: softwareCost ? Number(softwareCost) : null,
                });
              }}
              className="p-5 space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    ADP Project Code
                  </label>
                  <input
                    value={adpCode}
                    onChange={(e) => setAdpCode(e.target.value)}
                    placeholder="e.g. 224310500"
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Implementing Agency
                  </label>
                  <select
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  >
                    <option value="">-- Select Agency --</option>
                    {(agencyData?.agencies || []).map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.shortCode ? `[${ag.shortCode}] ` : ""}
                        {ag.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Official Project Title (বাংলা) *
                </label>
                <input
                  required
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  English Title (Optional)
                </label>
                <input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Total (Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={totalCost}
                    onChange={(e) => setTotalCost(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    GoB (Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={gobCost}
                    onChange={(e) => setGobCost(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    PA (Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={paCost}
                    onChange={(e) => setPaCost(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-emerald-600">
                    Software (Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={softwareCost}
                    onChange={(e) => setSoftwareCost(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-emerald-500/40 text-xs"
                  />
                </div>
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
                  disabled={createMutation.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                >
                  {createMutation.isPending ? "Saving..." : "Save DPP"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
