"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, FileDown, Mail, Phone, Search, Users, X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";
import { displayBilingual } from "@/components/agencies/AgencyBadges";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";
import { QuickCopyButton } from "@/components/ui/QuickCopy";

interface EmployeeRow {
  id: string;
  employeeCode: string;
  nameEn: string;
  nameBn?: string | null;
  departmentEn?: string | null;
  sectionEn?: string | null;
  jobTitleEn?: string | null;
  officeMobile?: string | null;
  email?: string | null;
  employmentStatus?: string | null;
  _count: { ownedOpps: number; activities: number };
  ownedOpps: { id: string; estimatedBudgetLakh?: string | null; stage: string }[];
}

const TEAM_COLUMNS: ColumnDef[] = [
  { key: "code", label: "Employee ID" },
  { key: "name", label: "Name" },
  { key: "role", label: "Job Title & Dept" },
  { key: "opps", label: "Owned Opps" },
  { key: "pipeline", label: "Pipeline Value" },
  { key: "activities", label: "Activities" },
  { key: "contact", label: "Phone / Email" },
  { key: "status", label: "Status" },
];

export default function TeamPage() {
  const { user, loading: authLoading, lang } = useAuth();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("ALL");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_team",
    TEAM_COLUMNS
  );

  const { data, isLoading } = useQuery({
    queryKey: ["team-members", q, dept],
    queryFn: () => {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (dept !== "ALL") sp.set("department", dept);
      return apiFetch<{ employees: EmployeeRow[] }>(`/team?${sp.toString()}`);
    },
    enabled: !!user,
  });

  const employees = data?.employees || [];
  const departments = useMemo(
    () =>
      Array.from(new Set(employees.map((e) => e.departmentEn).filter(Boolean) as string[])).sort(),
    [employees]
  );

  const exportCsv = () => {
    const header = [
      "SL",
      "Employee ID",
      "Name",
      "Job Title",
      "Department",
      "Owned Opps",
      "Pipeline (Lakh)",
      "Activities",
      "Mobile",
      "Email",
      "Status",
    ];
    const rows = employees.map((emp, idx) => {
      const pipelineLakh = emp.ownedOpps.reduce(
        (s, o) => s + Number(o.estimatedBudgetLakh || 0),
        0
      );
      return [
        idx + 1,
        emp.employeeCode,
        emp.nameEn,
        emp.jobTitleEn || "",
        emp.departmentEn || "",
        emp._count.ownedOpps,
        pipelineLakh,
        emp._count.activities,
        emp.officeMobile || "",
        emp.email || "",
        emp.employmentStatus || "Active",
      ];
    });
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `PSL_Team_Workload_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${employees.length} team members`);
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
                <span>Stakeholders &amp; Team</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">PSL Team &amp; Workload</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  PSL Internal Team &amp; Opportunity Workload
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                className="h-9 px-3 rounded-xl bg-muted border border-border/40 text-xs font-semibold outline-none"
              >
                <option value="ALL">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <div className="relative w-56">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search name, ID, role..."
                  className="w-full h-9 pl-9 pr-8 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ("")}
                    title="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="p-4 border-b border-border/40 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <ColumnVisibilityMenu
                  columns={TEAM_COLUMNS}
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
              <span className="text-[11px] font-semibold text-muted-foreground">
                {employees.length} team members
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border whitespace-nowrap">
                    <th className="px-3 py-3 text-center w-[56px] sticky left-0 z-10 bg-slate-100 dark:bg-slate-900 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]">
                      SL
                    </th>
                    {isVisible("code") && <th className="px-4 py-3">Employee ID</th>}
                    {isVisible("name") && <th className="px-4 py-3">Name</th>}
                    {isVisible("role") && <th className="px-4 py-3">Job Title &amp; Dept</th>}
                    {isVisible("opps") && <th className="px-4 py-3 text-right">Owned Opps</th>}
                    {isVisible("pipeline") && <th className="px-4 py-3 text-right">Pipeline Value</th>}
                    {isVisible("activities") && <th className="px-4 py-3 text-right">Activities</th>}
                    {isVisible("contact") && <th className="px-4 py-3">Phone / Email</th>}
                    {isVisible("status") && <th className="px-4 py-3">Status</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + TEAM_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        Loading team members...
                      </td>
                    </tr>
                  )}
                  {!isLoading && employees.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + TEAM_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        No team members found.
                      </td>
                    </tr>
                  )}
                  {employees.map((emp, idx) => {
                    const pipelineLakh = emp.ownedOpps.reduce(
                      (s, o) => s + Number(o.estimatedBudgetLakh || 0),
                      0
                    );
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-white dark:bg-slate-950"
                        : "bg-slate-50 dark:bg-slate-900";
                    return (
                      <tr
                        key={emp.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                      >
                        <td
                          className={`px-3 py-3 text-center font-mono text-muted-foreground sticky left-0 z-10 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] ${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors`}
                        >
                          {idx + 1}
                        </td>
                        {isVisible("code") && (
                          <td className="px-4 py-3 font-mono font-bold text-primary whitespace-nowrap">
                            {emp.employeeCode}
                          </td>
                        )}
                        {isVisible("name") && (
                          <td className="px-4 py-3 font-bold text-foreground whitespace-nowrap">
                            {displayBilingual(emp.nameEn, emp.nameBn, lang)}
                          </td>
                        )}
                        {isVisible("role") && (
                          <td className="px-4 py-3">
                            <div className="font-semibold text-foreground">
                              {emp.jobTitleEn || "Executive"}
                            </div>
                            <div className="text-[10.5px] text-muted-foreground">
                              {emp.departmentEn || "PSL"}
                            </div>
                          </td>
                        )}
                        {isVisible("opps") && (
                          <td className="px-4 py-3 text-right font-extrabold">
                            {emp._count.ownedOpps}
                          </td>
                        )}
                        {isVisible("pipeline") && (
                          <td className="px-4 py-3 text-right font-extrabold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                            ৳ {pipelineLakh.toLocaleString()} L
                          </td>
                        )}
                        {isVisible("activities") && (
                          <td className="px-4 py-3 text-right text-muted-foreground font-semibold">
                            {emp._count.activities}
                          </td>
                        )}
                        {isVisible("contact") && (
                          <td className="px-4 py-3 whitespace-nowrap space-y-0.5">
                            {emp.officeMobile && (
                              <div className="flex items-center gap-1">
                                <span className="inline-flex items-center gap-1 font-semibold">
                                  <Phone className="size-3 text-emerald-500" />
                                  {emp.officeMobile}
                                </span>
                                <QuickCopyButton value={emp.officeMobile} label="Mobile" />
                              </div>
                            )}
                            {emp.email && (
                              <div className="flex items-center gap-1">
                                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                                  <Mail className="size-3 text-primary" />
                                  {emp.email}
                                </span>
                                <QuickCopyButton value={emp.email} label="Email" />
                              </div>
                            )}
                          </td>
                        )}
                        {isVisible("status") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[9.5px] font-bold">
                              {emp.employmentStatus || "Active"}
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
    </div>
  );
}
