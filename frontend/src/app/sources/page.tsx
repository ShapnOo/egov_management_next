"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ExternalLink, FileDown, Globe2, Search } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

interface ReferenceSourceRow {
  id: string;
  title: string;
  url: string;
  sourceType?: string | null;
  verifiedDate?: string | null;
  notes?: string | null;
  agency?: { id: string; nameEn: string; shortCode?: string | null } | null;
}

const SOURCE_COLUMNS: ColumnDef[] = [
  { key: "title", label: "Source / Portal Title" },
  { key: "agency", label: "Agency" },
  { key: "type", label: "Source Type" },
  { key: "url", label: "Verified URL" },
  { key: "notes", label: "Audit Notes" },
];

export default function VerifiedSourcesPage() {
  const { user, loading: authLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_sources",
    SOURCE_COLUMNS
  );

  const { data, isLoading } = useQuery({
    queryKey: ["verified-sources"],
    queryFn: () =>
      apiFetch<{ referenceSources: ReferenceSourceRow[] }>("/catalog"),
    enabled: !!user,
  });

  const sources = useMemo(() => {
    const list = data?.referenceSources || [];
    if (!q.trim()) return list;
    const needle = q.toLowerCase();
    return list.filter((s) =>
      [s.title, s.url, s.sourceType, s.notes, s.agency?.nameEn, s.agency?.shortCode]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle))
    );
  }, [data, q]);

  const exportCsv = () => {
    const header = ["SL", "Title", "Agency", "Source Type", "URL", "Notes"];
    const rows = sources.map((s, idx) => [
      idx + 1,
      s.title,
      s.agency?.shortCode || s.agency?.nameEn || "General",
      s.sourceType || "",
      s.url,
      s.notes || "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Verified_Sources_${new Date().toISOString().slice(0, 10)}.csv`;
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
                <span>Ministries &amp; Agencies</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Verified Sources</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe2 className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Verified Sources &amp; Official Portals ({sources.length})
                </h1>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="p-4 border-b border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ColumnVisibilityMenu
                  columns={SOURCE_COLUMNS}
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
                  placeholder="Search portal, URL, agency..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border whitespace-nowrap">
                    <th className="px-3 py-3 text-center w-[56px] sticky left-0 z-10 bg-slate-100 dark:bg-slate-900 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]">
                      SL
                    </th>
                    {isVisible("title") && <th className="px-4 py-3">Source / Portal Title</th>}
                    {isVisible("agency") && <th className="px-4 py-3">Agency</th>}
                    {isVisible("type") && <th className="px-4 py-3">Source Type</th>}
                    {isVisible("url") && <th className="px-4 py-3">Verified URL</th>}
                    {isVisible("notes") && <th className="px-4 py-3">Audit Notes</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + SOURCE_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        Loading verified sources...
                      </td>
                    </tr>
                  )}
                  {!isLoading && sources.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + SOURCE_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        No verified sources found.
                      </td>
                    </tr>
                  )}
                  {sources.map((s, idx) => {
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-white dark:bg-slate-950"
                        : "bg-slate-50 dark:bg-slate-900";
                    return (
                      <tr
                        key={s.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                      >
                        <td
                          className={`px-3 py-3 text-center font-mono text-muted-foreground sticky left-0 z-10 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] ${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors`}
                        >
                          {idx + 1}
                        </td>
                        {isVisible("title") && (
                          <td className="px-4 py-3 font-bold text-foreground">{s.title}</td>
                        )}
                        {isVisible("agency") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            {s.agency ? (
                              <Link
                                href={`/agencies/${s.agency.id}`}
                                className="font-bold text-primary hover:underline"
                              >
                                {s.agency.shortCode || s.agency.nameEn}
                              </Link>
                            ) : (
                              <span className="text-muted-foreground">General / National</span>
                            )}
                          </td>
                        )}
                        {isVisible("type") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold">
                              {s.sourceType || "OFFICIAL_PORTAL"}
                            </span>
                          </td>
                        )}
                        {isVisible("url") && (
                          <td className="px-4 py-3">
                            <a
                              href={s.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-primary font-semibold hover:underline break-all"
                            >
                              <span>{s.url}</span>
                              <ExternalLink className="size-3 shrink-0" />
                            </a>
                          </td>
                        )}
                        {isVisible("notes") && (
                          <td className="px-4 py-3 text-muted-foreground max-w-[280px]">
                            {s.notes || "—"}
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
