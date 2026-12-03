"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ChevronRight,
  Edit3,
  FileDown,
  FolderKanban,
  LayoutGrid,
  List,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

const OPP_COLUMNS: ColumnDef[] = [
  { key: "code", label: "Code" },
  { key: "title", label: "Opportunity" },
  { key: "agency", label: "Agency" },
  { key: "stage", label: "Stage (Inline)" },
  { key: "priority", label: "Priority (Inline)" },
  { key: "budget", label: "Budget (৳ Lakh)" },
  { key: "owner", label: "Owner (Inline)" },
];

interface OpportunityRow {
  id: string;
  opportunityCode: string;
  titleEn: string;
  stage: string;
  opportunityType: string;
  estimatedBudgetLakh?: string | null;
  probabilityPct: number;
  priority: string;
  rankOrder?: number | null;
  whyNowTrigger?: string | null;
  agency: {
    id: string;
    nameEn: string;
    shortCode?: string | null;
    intelligence?: { pitchStance?: string | null; pitchDont?: string | null } | null;
  };
  ownerEmployee?: { id: string; nameEn: string } | null;
}

interface TeamOption {
  id: string;
  nameEn: string;
  departmentEn?: string | null;
}

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
  intelligence?: { pitchStance?: string | null; pitchDont?: string | null } | null;
}

const STAGES = [
  "IDENTIFIED",
  "QUALIFIED",
  "CONTACTED",
  "DEMO_PRESENTED",
  "PROPOSAL_SENT",
  "TENDER_EGP",
  "NEGOTIATION",
  "AWARDED",
] as const;

export default function OpportunitiesPage() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"kanban" | "grid">("kanban");
  const [q, setQ] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_opportunities",
    OPP_COLUMNS
  );
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Add modal fields
  const [titleEn, setTitleEn] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [ownerEmployeeId, setOwnerEmployeeId] = useState("");
  const [budget, setBudget] = useState("");
  const [priority, setPriority] = useState("HIGH");
  const [whyNow, setWhyNow] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["opportunities", q, priorityFilter],
    queryFn: () => {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (priorityFilter !== "ALL") sp.set("priority", priorityFilter);
      return apiFetch<{ opportunities: OpportunityRow[]; teamMembers: TeamOption[] }>(
        `/opportunities?${sp.toString()}`,
      );
    },
    enabled: !!user,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-opp"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const patchOpp = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      apiFetch(`/opportunities/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      toast.success("Opportunity updated");
    },
    onError: (err: Error) => toast.error(err.message || "Update failed"),
  });

  const createOpp = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch("/opportunities", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      setIsAddOpen(false);
      setTitleEn("");
      setBudget("");
      setWhyNow("");
    },
  });

  const opportunities = data?.opportunities || [];
  const teamMembers = data?.teamMembers || [];
  const selectedAgency = useMemo(
    () => (agencyData?.agencies || []).find((a) => a.id === agencyId),
    [agencyData, agencyId],
  );

  const exportCsv = () => {
    const header = ["Code", "Title", "Agency", "Stage", "Priority", "Budget (Lakh)", "Owner"];
    const rows = opportunities.map((o) => [
      o.opportunityCode,
      o.titleEn,
      o.agency.nameEn,
      o.stage,
      o.priority,
      o.estimatedBudgetLakh || "0",
      o.ownerEmployee?.nameEn || "Unassigned",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `software_opportunities_${new Date().toISOString().slice(0, 10)}.csv`;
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
          <div className="bg-card rounded-lg border border-border/80 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Projects &amp; Pipeline</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Software Opportunities</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FolderKanban className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Software Opportunities Pipeline
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex p-1 rounded-xl bg-muted border border-border/40">
                <button
                  type="button"
                  onClick={() => setViewMode("kanban")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "kanban"
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted-foreground"
                  }`}
                >
                  <LayoutGrid className="size-3.5" />
                  Kanban
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-card text-primary shadow-2xs"
                      : "text-muted-foreground"
                  }`}
                >
                  <List className="size-3.5" />
                  Grid
                </button>
              </div>

              <Link
                href="/opportunities/new"
                className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="size-4" />
                New Opportunity
              </Link>
            </div>
          </div>

          {/* Toolbar */}
          <div className="bg-card rounded-lg border border-border/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportCsv}
                className="h-8.5 px-3 rounded-lg border border-border/60 hover:bg-muted text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <FileDown className="size-3.5 text-emerald-500" />
                <span>Excel / CSV</span>
              </button>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="h-8.5 px-3 rounded-lg bg-muted border border-border/40 text-xs font-semibold outline-none"
              >
                <option value="ALL">All Priorities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search code, title, agency..."
                className="w-full h-8.5 pl-9 pr-3 rounded-lg bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="h-64 rounded-xl bg-card border border-border animate-pulse" />
          ) : viewMode === "kanban" ? (
            /* KANBAN VIEW */
            <div className="flex gap-3 overflow-x-auto pb-3">
              {STAGES.map((stage) => {
                const colRows = opportunities.filter((o) => o.stage === stage);
                const colBudget = colRows.reduce(
                  (s, o) => s + Number(o.estimatedBudgetLakh || 0),
                  0,
                );
                return (
                  <div
                    key={stage}
                    className="w-[290px] shrink-0 rounded-xl bg-muted/40 border border-border/70 flex flex-col max-h-[72vh]"
                  >
                    <div className="p-3 border-b border-border/60 flex items-center justify-between bg-card/80 rounded-t-xl">
                      <div>
                        <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-foreground">
                          {stage.replaceAll("_", " ")}
                        </div>
                        <div className="text-[10px] text-muted-foreground font-semibold">
                          ৳ {colBudget.toLocaleString()} L
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-extrabold">
                        {colRows.length}
                      </span>
                    </div>

                    <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                      {colRows.map((o) => (
                        <div
                          key={o.id}
                          className="p-3 rounded-xl bg-card border border-border/75 shadow-2xs hover:border-primary/40 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[9.5px] font-mono font-bold text-primary">
                              {o.rankOrder ? `#${o.rankOrder} · ` : ""}
                              {o.opportunityCode}
                            </span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                o.priority === "CRITICAL"
                                  ? "bg-rose-500/15 text-rose-600"
                                  : "bg-amber-500/15 text-amber-600"
                              }`}
                            >
                              {o.priority}
                            </span>
                          </div>

                          <div className="text-xs font-bold text-foreground leading-snug">
                            {o.titleEn}
                          </div>

                          <Link
                            href={`/agencies/${o.agency.id}`}
                            className="inline-block text-[10.5px] font-bold text-primary hover:underline"
                          >
                            {o.agency.shortCode || o.agency.nameEn}
                          </Link>

                          {o.agency.intelligence?.pitchDont && (
                            <div className="p-1.5 rounded bg-rose-500/10 border border-rose-500/20 text-[9.5px] font-semibold text-rose-600 flex items-start gap-1">
                              <AlertTriangle className="size-3 shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{o.agency.intelligence.pitchDont}</span>
                            </div>
                          )}

                          <div className="pt-1.5 border-t border-border/40 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold text-foreground">
                              {Number(o.estimatedBudgetLakh || 0) > 0
                                ? `৳ ${Number(o.estimatedBudgetLakh).toLocaleString()} L`
                                : "Scope Est."}
                            </span>
                            <select
                              value={o.stage}
                              onChange={(e) =>
                                patchOpp.mutate({ id: o.id, body: { stage: e.target.value } })
                              }
                              className="h-6.5 px-1.5 rounded bg-muted border border-border/50 text-[10px] font-bold outline-none cursor-pointer"
                            >
                              {STAGES.map((st) => (
                                <option key={st} value={st}>
                                  {st.replaceAll("_", " ")}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* GRID VIEW WITH INLINE EDITING */
            <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
              <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
              <div className="px-4 py-2.5 border-b border-border/50 flex items-center justify-between bg-muted/20">
                <span className="text-[11px] font-bold text-muted-foreground">
                  {opportunities.length} opportunities
                </span>
                <ColumnVisibilityMenu
                  columns={OPP_COLUMNS}
                  hiddenCols={hiddenCols}
                  onToggle={toggle}
                  onReset={reset}
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs whitespace-nowrap">
                  <thead>
                    <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border">
                      <th className="px-3 py-3 text-center w-[74px] sticky left-0 z-10 bg-slate-100 dark:bg-slate-900 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]">
                        SL / Edit
                      </th>
                      {isVisible("code") && <th className="px-4 py-3">Code</th>}
                      {isVisible("title") && <th className="px-4 py-3">Opportunity</th>}
                      {isVisible("agency") && <th className="px-4 py-3">Agency</th>}
                      {isVisible("stage") && <th className="px-4 py-3">Stage (Inline)</th>}
                      {isVisible("priority") && <th className="px-4 py-3">Priority (Inline)</th>}
                      {isVisible("budget") && <th className="px-4 py-3">Budget (৳ Lakh)</th>}
                      {isVisible("owner") && <th className="px-4 py-3">Owner (Inline)</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {opportunities.map((o, idx) => {
                      const rowBg =
                        idx % 2 === 0
                          ? "bg-white dark:bg-slate-950"
                          : "bg-slate-50 dark:bg-slate-900";
                      return (
                        <tr
                          key={o.id}
                          className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                        >
                          <td
                            className={`px-3 py-2.5 text-center sticky left-0 z-10 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] ${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors`}
                          >
                            <div className="flex items-center justify-center gap-1.5">
                              <span className="text-[11px] font-mono text-muted-foreground">
                                {idx + 1}
                              </span>
                              <Link
                                href={`/opportunities/${o.id}/edit`}
                                title="Edit Opportunity"
                                className="size-6 rounded bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center justify-center transition-colors"
                              >
                                <Edit3 className="size-3" />
                              </Link>
                            </div>
                          </td>
                          {isVisible("code") && (
                            <td className="px-4 py-2.5 font-mono font-bold text-primary">
                              {o.rankOrder ? `#${o.rankOrder} · ` : ""}
                              {o.opportunityCode}
                            </td>
                          )}
                          {isVisible("title") && (
                            <td className="px-4 py-2.5 max-w-[320px] whitespace-normal">
                              <div className="font-bold text-foreground">{o.titleEn}</div>
                              {o.whyNowTrigger && (
                                <div className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">
                                  {o.whyNowTrigger}
                                </div>
                              )}
                            </td>
                          )}
                          {isVisible("agency") && (
                            <td className="px-4 py-2.5">
                              <Link
                                href={`/agencies/${o.agency.id}`}
                                className="font-bold text-primary hover:underline"
                              >
                                {o.agency.shortCode || o.agency.nameEn}
                              </Link>
                            </td>
                          )}
                          {isVisible("stage") && (
                            <td className="px-4 py-2.5">
                              <select
                                value={o.stage}
                                onChange={(e) =>
                                  patchOpp.mutate({ id: o.id, body: { stage: e.target.value } })
                                }
                                className="h-7.5 px-2 rounded-lg bg-muted border border-border/50 text-[11px] font-bold cursor-pointer"
                              >
                                {STAGES.map((st) => (
                                  <option key={st} value={st}>
                                    {st.replaceAll("_", " ")}
                                  </option>
                                ))}
                              </select>
                            </td>
                          )}
                          {isVisible("priority") && (
                            <td className="px-4 py-2.5">
                              <select
                                value={o.priority}
                                onChange={(e) =>
                                  patchOpp.mutate({ id: o.id, body: { priority: e.target.value } })
                                }
                                className="h-7.5 px-2 rounded-lg bg-muted border border-border/50 text-[11px] font-bold cursor-pointer"
                              >
                                {["CRITICAL", "HIGH", "MEDIUM", "LOW"].map((p) => (
                                  <option key={p} value={p}>
                                    {p}
                                  </option>
                                ))}
                              </select>
                            </td>
                          )}
                          {isVisible("budget") && (
                            <td className="px-4 py-2.5 font-extrabold text-foreground">
                              {Number(o.estimatedBudgetLakh || 0) > 0
                                ? `৳ ${Number(o.estimatedBudgetLakh).toLocaleString()} L`
                                : "Scope Est."}
                            </td>
                          )}
                          {isVisible("owner") && (
                            <td className="px-4 py-2.5">
                              <select
                                value={o.ownerEmployee?.id || ""}
                                onChange={(e) =>
                                  patchOpp.mutate({
                                    id: o.id,
                                    body: { ownerEmployeeId: e.target.value || null },
                                  })
                                }
                                className="h-7.5 px-2 rounded-lg bg-muted border border-border/50 text-[11px] font-semibold cursor-pointer"
                              >
                                <option value="">Unassigned</option>
                                {teamMembers.map((tm) => (
                                  <option key={tm.id} value={tm.id}>
                                    {tm.nameEn}
                                  </option>
                                ))}
                              </select>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add Opportunity Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Create Software Opportunity</span>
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
                createOpp.mutate({
                  titleEn,
                  agencyId,
                  ownerEmployeeId: ownerEmployeeId || null,
                  estimatedBudgetLakh: budget ? Number(budget) : null,
                  priority,
                  whyNowTrigger: whyNow || null,
                });
              }}
              className="p-5 space-y-3"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Target Agency *
                </label>
                <select
                  required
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

              {selectedAgency?.intelligence?.pitchDont && (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] font-semibold text-rose-600 flex items-start gap-1.5">
                  <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                  <span>Guardrail Warning: {selectedAgency.intelligence.pitchDont}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Opportunity / Software Title *
                </label>
                <input
                  required
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. Digital Ad Billing & Circulation ERP"
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Budget (Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border text-xs"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    PSL Owner
                  </label>
                  <select
                    value={ownerEmployeeId}
                    onChange={(e) => setOwnerEmployeeId(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border text-xs"
                  >
                    <option value="">Unassigned</option>
                    {teamMembers.map((tm) => (
                      <option key={tm.id} value={tm.id}>
                        {tm.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Why Now (2026 Trigger)
                </label>
                <input
                  value={whyNow}
                  onChange={(e) => setWhyNow(e.target.value)}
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
                  disabled={createOpp.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                >
                  {createOpp.isPending ? "Creating..." : "Create Opportunity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
