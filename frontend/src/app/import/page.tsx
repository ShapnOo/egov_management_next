"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Database,
  FileSpreadsheet,
  Upload,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";

interface PreviewResponse {
  fileName: string;
  sheetNames: string[];
  activeSheet: string;
  detectedType: string;
  totalRows: number;
  headers: string[];
  warnings: { row: number; message: string }[];
  previewRows: Record<string, unknown>[];
}

interface CommitResponse {
  detectedType: string;
  activeSheet: string;
  importedCount: number;
}

export default function SmartImportPage() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [base64, setBase64] = useState("");
  const [selectedSheet, setSelectedSheet] = useState<string | undefined>(undefined);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [commitResult, setCommitResult] = useState<CommitResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewMutation = useMutation({
    mutationFn: (payload: { fileName: string; base64: string; sheetName?: string }) =>
      apiFetch<PreviewResponse>("/imports/preview", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      setPreview(data);
      setSelectedSheet(data.activeSheet);
      setErrorMsg(null);
      setCommitResult(null);
      toast.info(`Previewed ${data.totalRows} rows from ${data.activeSheet}`);
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Failed to parse Excel file";
      setErrorMsg(msg);
      toast.error(msg);
    },
  });

  const commitMutation = useMutation({
    mutationFn: () =>
      apiFetch<CommitResponse>("/imports/commit", {
        method: "POST",
        body: JSON.stringify({ fileName, base64, sheetName: selectedSheet }),
      }),
    onSuccess: (data) => {
      setCommitResult(data);
      setErrorMsg(null);
      toast.success(`Imported ${data.importedCount} records into PostgreSQL`);
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Import commit failed";
      setErrorMsg(msg);
      toast.error(msg);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const b64 = btoa(binary);
    setFileName(file.name);
    setBase64(b64);
    previewMutation.mutate({ fileName: file.name, base64: b64 });
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 space-y-4">
          <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs">
            <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
              <ChevronRight className="size-2.5" />
              <span>Data Hub</span>
              <ChevronRight className="size-2.5" />
              <span className="text-foreground">Smart Excel Importer</span>
            </div>
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="size-5 text-primary" />
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                Smart Excel / CSV Importer
              </h1>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Upload any of your e-Governance Excel sheets (Mother Projects, PSL Team, Contacts, or
              Agency Intelligence). The parser auto-cleans dates, BD phone numbers, and ADP codes.
            </p>
          </div>

          {/* Upload Zone */}
          <div className="bg-card rounded-xl border-2 border-dashed border-primary/35 p-8 text-center space-y-3 hover:border-primary/60 transition-colors">
            <div className="size-12 rounded-2xl bg-primary/10 text-primary mx-auto grid place-items-center">
              <Upload className="size-6" />
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">
                {fileName ? `Selected: ${fileName}` : "Choose an .xlsx or .csv file to import"}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Supports multi-sheet workbooks like Project_Opportunities_Tracker.xlsx
              </p>
            </div>
            <label className="inline-flex items-center gap-2 h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold cursor-pointer shadow-xs">
              <FileSpreadsheet className="size-4" />
              <span>{previewMutation.isPending ? "Analyzing..." : "Browse Excel / CSV"}</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-xs font-bold text-destructive">
              {errorMsg}
            </div>
          )}

          {commitResult && (
            <div className="p-4 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="size-5 shrink-0" />
              <span>
                Successfully imported {commitResult.importedCount} records from sheet &ldquo;
                {commitResult.activeSheet}&rdquo; ({commitResult.detectedType}) into PostgreSQL!
              </span>
            </div>
          )}

          {preview && (
            <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
              <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-emerald-500" />
              <div className="p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-border/50">
                  <div className="flex items-center gap-4 flex-wrap">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-muted-foreground">
                        Detected Format
                      </div>
                      <div className="text-sm font-extrabold text-primary">{preview.detectedType}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase text-muted-foreground">
                        Active Sheet
                      </div>
                      <select
                        value={selectedSheet}
                        onChange={(e) => {
                          const sh = e.target.value;
                          setSelectedSheet(sh);
                          previewMutation.mutate({ fileName, base64, sheetName: sh });
                        }}
                        className="h-8 px-2.5 rounded-lg bg-muted border border-border text-xs font-bold"
                      >
                        {preview.sheetNames.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase text-muted-foreground">
                        Total Rows
                      </div>
                      <div className="text-sm font-extrabold text-foreground">
                        {preview.totalRows}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => commitMutation.mutate()}
                    disabled={commitMutation.isPending}
                    className="h-9.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Database className="size-4" />
                    <span>
                      {commitMutation.isPending
                        ? "Importing..."
                        : `Commit ${preview.totalRows} Rows to PostgreSQL`}
                    </span>
                  </button>
                </div>

                {preview.warnings.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                    <div className="text-[10px] font-extrabold uppercase text-amber-600 flex items-center gap-1">
                      <AlertTriangle className="size-3.5" />
                      Auto-Sanitization &amp; Data Warnings ({preview.warnings.length})
                    </div>
                    {preview.warnings.slice(0, 5).map((w, i) => (
                      <div key={i} className="text-[11px] text-foreground">
                        Row {w.row}: {w.message}
                      </div>
                    ))}
                  </div>
                )}

                <div className="overflow-x-auto rounded-lg border border-border/60">
                  <table className="w-full border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-900 border-b border-border text-[10.5px] uppercase font-bold text-slate-700 dark:text-slate-200">
                        {preview.previewRows[0] &&
                          Object.keys(preview.previewRows[0])
                            .slice(0, 7)
                            .map((k) => (
                              <th key={k} className="px-3 py-2.5">
                                {k}
                              </th>
                            ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {preview.previewRows.map((row, idx) => (
                        <tr
                          key={idx}
                          className={`${
                            idx % 2 === 0
                              ? "bg-white dark:bg-slate-950"
                              : "bg-slate-50 dark:bg-slate-900"
                          } hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                        >
                          {Object.keys(preview.previewRows[0])
                            .slice(0, 7)
                            .map((k) => (
                              <td key={k} className="px-3 py-2 max-w-[220px] truncate">
                                {row[k] !== null && row[k] !== undefined ? String(row[k]) : "—"}
                              </td>
                            ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
