"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Edit3, ExternalLink, FileDown, Gavel, Plus, Search } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";
import { QuickCopyButton } from "@/components/ui/QuickCopy";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

interface TenderRow {
  id: string;
  opportunityCode: string;
  titleEn: string;
  stage: string;
  opportunityType: string;
  egpTenderId?: string | null;
  submissionDeadline?: string | null;
  estimatedBudgetLakh?: string | null;
  priority: string;
  agency: {
    id: string;
    nameEn: string;
    shortCode?: string | null;
    targetProcuringOffice?: string | null;
  };
  motherProject?: { adpProjectCode?: string | null; titleBn: string } | null;
  ownerEmployee?: { nameEn: string } | null;
}

const TENDER_COLUMNS: ColumnDef[] = [
  { key: "code", label: "Code / e-GP ID" },
  { key: "scope", label: "Tender / DPP Software Scope" },
  { key: "agency", label: "Procuring Agency" },
  { key: "adp", label: "Mother ADP" },
  { key: "value", label: "Est. Value" },
  { key: "deadline", label: "Deadline" },
  { key: "stage", label: "Stage" },
  { key: "owner", label: "Lead Owner" },
];

export default function TendersPage() {
  const { user, loading: authLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const [stageFilter, setStageFilter] = useState("ALL");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_tenders",
    TENDER_COLUMNS
  );

  const { data, isLoading } = useQuery({
    queryKey: ["tenders-list"],
    queryFn: () => apiFetch<{ tenders: TenderRow[] }>("/tenders"),
    enabled: !!user,
  });

  const tenders = useMemo(() => {
    const list = data?.tenders || [];
    return list.filter((t) => {
      if (stageFilter !== "ALL" && t.stage !== stageFilter) return false;
      if (!q.trim()) return true;
      const needle = q.toLowerCase();
      return [
        t.egpTenderId,
        t.opportunityCode,
        t.titleEn,
        t.agency.nameEn,
        t.agency.shortCode,
        t.motherProject?.adpProjectCode,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle));
    });
  }, [data, q, stageFilter]);

  const exportCsv = () => {
    const header = [
      "Code / e-GP ID",
      "Tender Scope",
      "Type",
      "Agency",
      "Mother ADP",
      "Est. Value (Lakh)",
      "Deadline",
      "Stage",
      "Lead Owner",
    ];
    const rows = tenders.map((t) => [
      t.egpTenderId || t.opportunityCode,
      t.titleEn,
      t.opportunityType,
      t.agency.shortCode || t.agency.nameEn,
      t.motherProject?.adpProjectCode || "",
      t.estimatedBudgetLakh || "",
      t.submissionDeadline ? t.submissionDeadline.slice(0, 10) : "",
      t.stage,
      t.ownerEmployee?.nameEn || "Unassigned",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eGP_DPP_Tenders_${new Date().toISOString().slice(0, 10)}.csv`;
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
                <span className="text-foreground">e-GP &amp; Tenders</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Gavel className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  e-GP &amp; DPP Tenders Tracker
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <a
                href="https://www.eprocure.gov.bd"
                target="_blank"
                rel="noreferrer"
                className="h-9 px-3.5 rounded-xl border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>Open e-GP Portal</span>
                <ExternalLink className="size-3.5 text-primary" />
              </a>
              <Link
                href="/tenders/new"
                className="h-9 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="size-4" />
                <span>Add Tender</span>
              </Link>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="p-4 border-b border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <ColumnVisibilityMenu
                  columns={TENDER_COLUMNS}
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
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value)}
                  className="h-9 px-3 rounded-xl bg-muted border border-border/50 text-xs font-semibold outline-none"
                >
                  <option value="ALL">All Stages</option>
                  <option value="TENDER_EGP">TENDER EGP</option>
                  <option value="QUALIFIED">QUALIFIED</option>
                  <option value="PROPOSAL_SENT">PROPOSAL SENT</option>
                  <option value="NEGOTIATION">NEGOTIATION</option>
                  <option value="AWARDED">AWARDED</option>
                </select>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search e-GP ID, agency, ADP..."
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
                    {isVisible("code") && <th className="px-4 py-3">Code / e-GP ID</th>}
                    {isVisible("scope") && (
                      <th className="px-4 py-3">Tender / DPP Software Scope</th>
                    )}
                    {isVisible("agency") && <th className="px-4 py-3">Procuring Agency</th>}
                    {isVisible("adp") && <th className="px-4 py-3">Mother ADP</th>}
                    {isVisible("value") && <th className="px-4 py-3">Est. Value</th>}
                    {isVisible("deadline") && <th className="px-4 py-3">Deadline</th>}
                    {isVisible("stage") && <th className="px-4 py-3">Stage</th>}
                    {isVisible("owner") && <th className="px-4 py-3">Lead Owner</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + TENDER_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        Loading e-GP &amp; DPP tenders...
                      </td>
                    </tr>
                  )}
                  {!isLoading && tenders.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + TENDER_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        No tenders match your filter.
                      </td>
                    </tr>
                  )}
                  {tenders.map((t, idx) => {
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-white dark:bg-slate-950"
                        : "bg-slate-50 dark:bg-slate-900";
                    return (
                      <tr
                        key={t.id}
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
                              href={`/tenders/${t.id}/edit`}
                              title="Edit Tender"
                              className="size-6 rounded bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center justify-center transition-colors"
                            >
                              <Edit3 className="size-3" />
                            </Link>
                          </div>
                        </td>
                        {isVisible("code") && (
                          <td className="px-4 py-3 font-mono font-bold text-primary whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <span>{t.egpTenderId || t.opportunityCode}</span>
                              <QuickCopyButton
                                value={t.egpTenderId || t.opportunityCode}
                                label="Tender ID"
                              />
                            </div>
                          </td>
                        )}
                        {isVisible("scope") && (
                          <td className="px-4 py-3">
                            <div className="font-bold text-foreground">{t.titleEn}</div>
                            <div className="text-[10px] text-muted-foreground">
                              {t.opportunityType.replaceAll("_", " ")}
                            </div>
                          </td>
                        )}
                        {isVisible("agency") && (
                          <td className="px-4 py-3">
                            <Link
                              href={`/agencies/${t.agency.id}`}
                              className="font-bold text-primary hover:underline"
                            >
                              {t.agency.shortCode || t.agency.nameEn}
                            </Link>
                            {t.agency.targetProcuringOffice && (
                              <div className="text-[10px] text-muted-foreground max-w-[220px] truncate">
                                {t.agency.targetProcuringOffice}
                              </div>
                            )}
                          </td>
                        )}
                        {isVisible("adp") && (
                          <td className="px-4 py-3 font-mono text-[11px]">
                            {t.motherProject?.adpProjectCode || "—"}
                          </td>
                        )}
                        {isVisible("value") && (
                          <td className="px-4 py-3 font-extrabold whitespace-nowrap">
                            {Number(t.estimatedBudgetLakh || 0) > 0
                              ? `৳ ${Number(t.estimatedBudgetLakh).toLocaleString()} L`
                              : "Scope Est."}
                          </td>
                        )}
                        {isVisible("deadline") && (
                          <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                            {t.submissionDeadline
                              ? new Date(t.submissionDeadline).toLocaleDateString()
                              : "—"}
                          </td>
                        )}
                        {isVisible("stage") && (
                          <td className="px-4 py-3">
                            <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold">
                              {t.stage.replaceAll("_", " ")}
                            </span>
                          </td>
                        )}
                        {isVisible("owner") && (
                          <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                            {t.ownerEmployee?.nameEn || "Unassigned"}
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
