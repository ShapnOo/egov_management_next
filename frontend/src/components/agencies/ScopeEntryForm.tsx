"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";

export interface ScopeFormValues {
  nameEn: string;
  shortCode: string;
  statusLabel: string;
  allPortalUrls: string;
  serviceArea: string;
  existingSolutionSummary: string;
  verifiedReferences: string;
  proposedSolutionScope: string;
  reusableProductLine: string;
  priorityTier: string;
  mygovIntegrationLabel: string;
  digitalMaturity: string;
  fundingSignal: string;
  procurementPath: string;
  mandatoryIntegrations: string;
  pitchStance: string;
  pitchDo: string;
  pitchDont: string;
  realityCheckNotes: string;
  targetProcuringOffice: string;
}

const DEFAULT_VALUES: ScopeFormValues = {
  nameEn: "",
  shortCode: "",
  statusLabel: "Active Agency",
  allPortalUrls: "",
  serviceArea: "",
  existingSolutionSummary: "",
  verifiedReferences: "",
  proposedSolutionScope: "",
  reusableProductLine: "",
  priorityTier: "Tier 2 - Warm",
  mygovIntegrationLabel: "No (0 Services)",
  digitalMaturity: "Low (Manual/PDF/G-Forms)",
  fundingSignal: "",
  procurementPath: "",
  mandatoryIntegrations: "D-Nothi, iBAS++, GPMS",
  pitchStance: "NEUTRAL",
  pitchDo: "",
  pitchDont: "",
  realityCheckNotes: "",
  targetProcuringOffice: "",
};

interface Agency360Payload {
  agency: {
    id: string;
    nameEn: string;
    shortCode?: string | null;
    statusLabel?: string | null;
    portalUrl?: string | null;
    allPortalUrls?: string | null;
    mygovIntegrationLabel?: string | null;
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
      pitchStance?: string | null;
      pitchDo?: string | null;
      pitchDont?: string | null;
      realityCheckNotes?: string | null;
    } | null;
  };
}

export function ScopeEntryForm({
  agencyId,
  backHref = "/scope-sheet",
}: {
  agencyId?: string;
  backHref?: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<ScopeFormValues>(DEFAULT_VALUES);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["agency-edit-360", agencyId],
    queryFn: () => apiFetch<Agency360Payload>(`/agencies/${agencyId}/360`),
    enabled: !!agencyId,
  });

  useEffect(() => {
    if (!data?.agency) return;
    const a = data.agency;
    const i = a.intelligence;
    setForm({
      nameEn: a.nameEn || "",
      shortCode: a.shortCode || "",
      statusLabel: a.statusLabel || "Active Agency",
      allPortalUrls: a.allPortalUrls || a.portalUrl || "",
      serviceArea: i?.serviceArea || "",
      existingSolutionSummary: i?.existingSolutionSummary || "",
      verifiedReferences: i?.verifiedReferences || "",
      proposedSolutionScope: i?.proposedSolutionScope || "",
      reusableProductLine: i?.reusableProductLine || "",
      priorityTier: i?.priorityTier || "",
      mygovIntegrationLabel: a.mygovIntegrationLabel || "No (0 Services)",
      digitalMaturity: i?.digitalMaturity || "",
      fundingSignal: i?.fundingSignal || "",
      procurementPath: i?.procurementPath || "",
      mandatoryIntegrations: i?.mandatoryIntegrations || "",
      pitchStance: i?.pitchStance || "NEUTRAL",
      pitchDo: i?.pitchDo || "",
      pitchDont: i?.pitchDont || "",
      realityCheckNotes: i?.realityCheckNotes || "",
      targetProcuringOffice: a.targetProcuringOffice || "",
    });
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (agencyId) {
        await apiFetch(`/agencies/scope-entry/${agencyId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        await apiFetch(`/agencies/${agencyId}/intelligence`, {
          method: "PUT",
          body: JSON.stringify({
            serviceArea: form.serviceArea || null,
            existingSolutionSummary: form.existingSolutionSummary || null,
            verifiedReferences: form.verifiedReferences || null,
            proposedSolutionScope: form.proposedSolutionScope || null,
            reusableProductLine: form.reusableProductLine || null,
            priorityTier: form.priorityTier || null,
            digitalMaturity: form.digitalMaturity || null,
            fundingSignal: form.fundingSignal || null,
            procurementPath: form.procurementPath || null,
            mandatoryIntegrations: form.mandatoryIntegrations || null,
            pitchStance: form.pitchStance,
            pitchDo: form.pitchDo || null,
            pitchDont: form.pitchDont || null,
            realityCheckNotes: form.realityCheckNotes || null,
          }),
        });
      } else {
        await apiFetch("/agencies/scope-entry", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scope-sheet-agencies"] });
      queryClient.invalidateQueries({ queryKey: ["agencies"] });
      if (agencyId) queryClient.invalidateQueries({ queryKey: ["agency-360", agencyId] });
      router.push(backHref);
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save entry");
    },
  });

  if (agencyId && isLoading) {
    return <div className="h-64 rounded-xl bg-card border border-border animate-pulse" />;
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setErrorMsg(null);
        saveMutation.mutate();
      }}
      className="space-y-4"
    >
      {/* Top Bar */}
      <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="h-9 px-3 rounded-lg border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="size-3.5" />
            Back
          </Link>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-foreground">
              {agencyId
                ? `Edit Agency Scope: ${form.nameEn || "..."}`
                : "New Agency Software Scope Entry"}
            </h1>
            <p className="text-xs text-muted-foreground">
              Full 16-column e-Governance audit &amp; scope entry form
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="h-9.5 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Save className="size-4" />
          <span>{saveMutation.isPending ? "Saving..." : "Save Entry"}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-xs font-bold text-destructive">
          {errorMsg}
        </div>
      )}

      {/* Section 1: Agency Identity & Classification */}
      <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-primary border-b border-border/50 pb-2">
          1. Agency Identity &amp; Classification
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Agency / Organization *
            </label>
            <input
              required
              value={form.nameEn}
              onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
              placeholder="e.g. Bangladesh Betar"
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Short Code
            </label>
            <input
              value={form.shortCode}
              onChange={(e) => setForm({ ...form, shortCode: e.target.value })}
              placeholder="e.g. DFP"
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Status
            </label>
            <input
              value={form.statusLabel}
              onChange={(e) => setForm({ ...form, statusLabel: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Priority Tier
            </label>
            <select
              value={form.priorityTier}
              onChange={(e) => setForm({ ...form, priorityTier: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            >
              <option value="">Select Tier</option>
              <option value="Tier 1 - Hot">Tier 1 - Hot</option>
              <option value="Tier 2 - Warm">Tier 2 - Warm</option>
              <option value="Tier 3 - Watchlist">Tier 3 - Watchlist</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              myGov Integration
            </label>
            <input
              value={form.mygovIntegrationLabel}
              onChange={(e) => setForm({ ...form, mygovIntegrationLabel: e.target.value })}
              placeholder="e.g. No (0 Services)"
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Digital Maturity
            </label>
            <input
              value={form.digitalMaturity}
              onChange={(e) => setForm({ ...form, digitalMaturity: e.target.value })}
              placeholder="e.g. Low (Manual/PDF/G-Forms)"
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Pitch Stance
            </label>
            <select
              value={form.pitchStance}
              onChange={(e) => setForm({ ...form, pitchStance: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            >
              {[
                "QUICK_WIN",
                "HIGH_OPPORTUNITY",
                "POLICY_TAILWIND",
                "REVENUE_ONLY",
                "WATCHLIST",
                "DO_NOT_PITCH",
                "NEUTRAL",
              ].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Portals, Service Area & Existing Audit */}
      <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-primary border-b border-border/50 pb-2">
          2. Portals, Operations &amp; Existing Solution Audit
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Official Portal &amp; Key URLs
            </label>
            <textarea
              rows={3}
              value={form.allPortalUrls}
              onChange={(e) => setForm({ ...form, allPortalUrls: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Service Area (Core Operations)
            </label>
            <textarea
              rows={3}
              value={form.serviceArea}
              onChange={(e) => setForm({ ...form, serviceArea: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Existing Solution (Deep Web Audit — Nothing Missed)
            </label>
            <textarea
              rows={4}
              value={form.existingSolutionSummary}
              onChange={(e) => setForm({ ...form, existingSolutionSummary: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Existing Solution References &amp; Verified Sources
            </label>
            <textarea
              rows={4}
              value={form.verifiedReferences}
              onChange={(e) => setForm({ ...form, verifiedReferences: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Proposed Scope, Funding, Procurement & Guardrails */}
      <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-primary border-b border-border/50 pb-2">
          3. Proposed Software Scope, Budget, Procurement &amp; Risks
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-primary">
              Proposed Solution / Software Scope
            </label>
            <textarea
              rows={4}
              value={form.proposedSolutionScope}
              onChange={(e) => setForm({ ...form, proposedSolutionScope: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-primary/40 focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-muted-foreground">
                Reusable Product Line
              </label>
              <input
                value={form.reusableProductLine}
                onChange={(e) => setForm({ ...form, reusableProductLine: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase text-muted-foreground">
                Mandatory Govt. Integrations
              </label>
              <input
                value={form.mandatoryIntegrations}
                onChange={(e) => setForm({ ...form, mandatoryIntegrations: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Funding Signal &amp; Budget Context
            </label>
            <textarea
              rows={2}
              value={form.fundingSignal}
              onChange={(e) => setForm({ ...form, fundingSignal: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Procurement Path
            </label>
            <textarea
              rows={2}
              value={form.procurementPath}
              onChange={(e) => setForm({ ...form, procurementPath: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-emerald-600">
              Pitch Do (Recommended Angle)
            </label>
            <input
              value={form.pitchDo}
              onChange={(e) => setForm({ ...form, pitchDo: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-rose-600">
              Pitch Don&apos;t (Warning / Restriction)
            </label>
            <input
              value={form.pitchDont}
              onChange={(e) => setForm({ ...form, pitchDont: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              2026 Reality Check &amp; Risks
            </label>
            <textarea
              rows={3}
              value={form.realityCheckNotes}
              onChange={(e) => setForm({ ...form, realityCheckNotes: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase text-muted-foreground">
              Target IT / Procuring Office
            </label>
            <textarea
              rows={3}
              value={form.targetProcuringOffice}
              onChange={(e) => setForm({ ...form, targetProcuringOffice: e.target.value })}
              className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
            />
          </div>
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div className="flex justify-end gap-2.5 pb-4">
        <Link
          href={backHref}
          className="h-10 px-5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold inline-flex items-center"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className="h-10 px-6 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-md cursor-pointer"
        >
          <Save className="size-4" />
          <span>{saveMutation.isPending ? "Saving..." : "Save Full Entry"}</span>
        </button>
      </div>
    </form>
  );
}
