"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FolderPlus,
  Globe,
  Phone,
  Printer,
  Save,
  ShieldAlert,
  X,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";
import {
  displayBilingual,
  PitchStanceBadge,
  PriorityTierBadge,
} from "@/components/agencies/AgencyBadges";

interface Agency360 {
  id: string;
  nameEn: string;
  nameBn?: string | null;
  shortCode?: string | null;
  entityType: string;
  statusLabel?: string | null;
  portalUrl?: string | null;
  allPortalUrls?: string | null;
  headquartersAddress?: string | null;
  mygovServiceCount: number;
  mygovIntegrationLabel?: string | null;
  targetProcuringOffice?: string | null;
  ministry?: { id: string; nameEn: string; nameBn?: string | null; shortCode?: string | null } | null;
  intelligence?: {
    serviceArea?: string | null;
    existingSolutionSummary?: string | null;
    existingSoftwareBreakdown?: string | null;
    verifiedReferences?: string | null;
    proposedSolutionScope?: string | null;
    reusableProductLine?: string | null;
    priorityTier?: string | null;
    digitalMaturity?: string | null;
    fundingSignal?: string | null;
    procurementPath?: string | null;
    mandatoryIntegrations?: string | null;
    realityCheckNotes?: string | null;
    pitchStance: string;
    riskLevel: string;
    pitchDo?: string | null;
    pitchDont?: string | null;
  } | null;
  contacts: {
    id: string;
    fullName?: string | null;
    designation?: string | null;
    additionalCharges?: string | null;
    mobile?: string | null;
    landline?: string | null;
    email?: string | null;
  }[];
  motherProjects: {
    id: string;
    adpProjectCode?: string | null;
    titleBn: string;
    totalCostLakh?: string | null;
    softwareAllocationLakh?: string | null;
  }[];
  opportunities: {
    id: string;
    opportunityCode: string;
    titleEn: string;
    stage: string;
    estimatedBudgetLakh?: string | null;
    whyNowTrigger?: string | null;
  }[];
}

export default function Agency360Page() {
  const params = useParams<{ id: string }>();
  const agencyId = params.id;
  const { user, loading: authLoading, lang } = useAuth();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "tech" | "contacts" | "dpps" | "opps">(
    "overview",
  );
  const [editingIntel, setEditingIntel] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Full Scope & Intelligence Draft Form State
  const [serviceArea, setServiceArea] = useState("");
  const [existingSolutionSummary, setExistingSolutionSummary] = useState("");
  const [existingSoftwareBreakdown, setExistingSoftwareBreakdown] = useState("");
  const [verifiedReferences, setVerifiedReferences] = useState("");
  const [proposedSolutionScope, setProposedSolutionScope] = useState("");
  const [reusableProductLine, setReusableProductLine] = useState("");
  const [priorityTier, setPriorityTier] = useState("");
  const [digitalMaturity, setDigitalMaturity] = useState("");
  const [fundingSignal, setFundingSignal] = useState("");
  const [procurementPath, setProcurementPath] = useState("");
  const [mandatoryIntegrations, setMandatoryIntegrations] = useState("");
  const [pitchStance, setPitchStance] = useState("NEUTRAL");
  const [riskLevel, setRiskLevel] = useState("LOW");
  const [pitchDo, setPitchDo] = useState("");
  const [pitchDont, setPitchDont] = useState("");
  const [realityCheckNotes, setRealityCheckNotes] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["agency-360", agencyId],
    queryFn: () => apiFetch<{ agency: Agency360 }>(`/agencies/${agencyId}/360`),
    enabled: !!user && !!agencyId,
  });

  const openFullEdit = () => {
    const intel = data?.agency?.intelligence;
    setServiceArea(intel?.serviceArea || "");
    setExistingSolutionSummary(intel?.existingSolutionSummary || "");
    setExistingSoftwareBreakdown(intel?.existingSoftwareBreakdown || "");
    setVerifiedReferences(intel?.verifiedReferences || "");
    setProposedSolutionScope(intel?.proposedSolutionScope || "");
    setReusableProductLine(intel?.reusableProductLine || "");
    setPriorityTier(intel?.priorityTier || "");
    setDigitalMaturity(intel?.digitalMaturity || "");
    setFundingSignal(intel?.fundingSignal || "");
    setProcurementPath(intel?.procurementPath || "");
    setMandatoryIntegrations(intel?.mandatoryIntegrations || "");
    setPitchStance(intel?.pitchStance || "NEUTRAL");
    setRiskLevel(intel?.riskLevel || "LOW");
    setPitchDo(intel?.pitchDo || "");
    setPitchDont(intel?.pitchDont || "");
    setRealityCheckNotes(intel?.realityCheckNotes || "");
    setEditingIntel(true);
  };

  const saveIntel = useMutation({
    mutationFn: () =>
      apiFetch(`/agencies/${agencyId}/intelligence`, {
        method: "PUT",
        body: JSON.stringify({
          serviceArea: serviceArea || null,
          existingSolutionSummary: existingSolutionSummary || null,
          existingSoftwareBreakdown: existingSoftwareBreakdown || null,
          verifiedReferences: verifiedReferences || null,
          proposedSolutionScope: proposedSolutionScope || null,
          reusableProductLine: reusableProductLine || null,
          priorityTier: priorityTier || null,
          digitalMaturity: digitalMaturity || null,
          fundingSignal: fundingSignal || null,
          procurementPath: procurementPath || null,
          mandatoryIntegrations: mandatoryIntegrations || null,
          pitchStance,
          riskLevel,
          pitchDo: pitchDo || null,
          pitchDont: pitchDont || null,
          realityCheckNotes: realityCheckNotes || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agency-360", agencyId] });
      setEditingIntel(false);
      setToastMsg("Full Agency Scope & 2026 Intelligence saved!");
      setTimeout(() => setToastMsg(null), 3500);
    },
  });

  const convertOpp = useMutation({
    mutationFn: () => apiFetch(`/agencies/${agencyId}/convert-opportunity`, { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agency-360", agencyId] });
      setActiveTab("opps");
      setToastMsg("Created new Software Opportunity from this Agency!");
      setTimeout(() => setToastMsg(null), 3500);
    },
  });

  if (authLoading || !user) return null;

  const agency = data?.agency;
  const intel = agency?.intelligence;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <Link
              href="/agencies"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <ArrowLeft className="size-3.5" />
              Back to Agency Directory
            </Link>
            {toastMsg && (
              <span className="px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 text-xs font-bold">
                {toastMsg}
              </span>
            )}
          </div>

          {isLoading || !agency ? (
            <div className="h-48 rounded-xl bg-card border border-border animate-pulse" />
          ) : (
            <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {agency.shortCode && (
                      <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-mono text-xs font-extrabold">
                        {agency.shortCode}
                      </span>
                    )}
                    <PriorityTierBadge tier={intel?.priorityTier} />
                    <PitchStanceBadge stance={intel?.pitchStance} />
                  </div>
                  <h1 className="text-xl font-extrabold tracking-tight text-foreground mt-2">
                    {displayBilingual(agency.nameEn, agency.nameBn, lang)}
                  </h1>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {agency.ministry?.nameEn || "Independent / Autonomous"} ·{" "}
                    {agency.targetProcuringOffice || agency.headquartersAddress || "Dhaka"}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/scope-sheet/${agency.id}/edit`}
                    className="h-9 px-3.5 rounded-xl border border-border hover:bg-muted text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Edit3 className="size-3.5 text-primary" />
                    <span>Edit Full Scope</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="h-9 px-3.5 rounded-xl border border-border hover:bg-muted text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="size-3.5 text-primary" />
                    <span>Print Dossier</span>
                  </button>
                  {agency.portalUrl && (
                    <a
                      href={agency.portalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-9 px-3.5 rounded-xl border border-border hover:bg-muted text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Globe className="size-3.5 text-primary" />
                      <span>Portal</span>
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => convertOpp.mutate()}
                    disabled={convertOpp.isPending}
                    className="h-9 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <FolderPlus className="size-3.5" />
                    <span>{convertOpp.isPending ? "Creating..." : "+ Opportunity"}</span>
                  </button>
                </div>
              </div>

              {/* Guardrail Banner */}
              {(intel?.pitchDont || intel?.pitchDo || intel?.realityCheckNotes) && (
                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                    intel.pitchStance === "DO_NOT_PITCH"
                      ? "bg-rose-500/8 border-rose-500/30"
                      : intel.pitchStance === "REVENUE_ONLY" || intel.pitchStance === "WATCHLIST"
                        ? "bg-amber-500/8 border-amber-500/30"
                        : "bg-emerald-500/8 border-emerald-500/25"
                  }`}
                >
                  <div className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                    <ShieldAlert className="size-3.5" />
                    2026 Reality Check &amp; Pitch Guardrail
                  </div>
                  {intel.realityCheckNotes && (
                    <p className="text-xs font-medium text-foreground">{intel.realityCheckNotes}</p>
                  )}
                  {intel.pitchDont && (
                    <p className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                      <AlertTriangle className="size-3.5 shrink-0" />
                      {intel.pitchDont}
                    </p>
                  )}
                  {intel.pitchDo && (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 shrink-0" />
                      {intel.pitchDo}
                    </p>
                  )}
                </div>
              )}

              {/* Tabs */}
              <div className="flex items-center gap-1 border-b border-border/60 pt-1 overflow-x-auto">
                {(
                  [
                    ["overview", "Overview, Funding & Procurement"],
                    ["tech", "Existing Tech, References & Scope"],
                    ["contacts", `Contacts (${agency.contacts.length})`],
                    ["dpps", `Mother DPPs (${agency.motherProjects.length})`],
                    ["opps", `Opportunities (${agency.opportunities.length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`px-3.5 py-2 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === key
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {activeTab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-muted/30 border border-border/50 space-y-3">
                    <div>
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground mb-1">
                        Service Area &amp; Core Operations
                      </div>
                      <p className="leading-relaxed text-foreground whitespace-pre-line">
                        {intel?.serviceArea || "—"}
                      </p>
                    </div>
                    {agency.allPortalUrls && (
                      <div className="pt-2 border-t border-border/50">
                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground mb-1">
                          Official Portals &amp; Key URLs
                        </div>
                        <p className="whitespace-pre-line text-primary font-medium">
                          {agency.allPortalUrls}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      Funding, Procurement &amp; Integrations
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <span className="text-muted-foreground">myGov Integration:</span>
                        <div className="font-bold text-foreground">
                          {agency.mygovIntegrationLabel || `${agency.mygovServiceCount} Services`}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Digital Maturity:</span>
                        <div className="font-bold text-foreground">
                          {intel?.digitalMaturity || "—"}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Reusable Product Line:</span>
                        <div className="font-bold text-primary">
                          {intel?.reusableProductLine || "—"}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Procurement Path:</span>
                        <div className="font-semibold text-foreground">
                          {intel?.procurementPath || "—"}
                        </div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-border/50">
                      <span className="text-muted-foreground font-semibold">
                        Funding Signal &amp; Budget Context:
                      </span>
                      <p className="font-medium text-foreground mt-0.5">
                        {intel?.fundingSignal || "—"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground font-semibold">
                        Mandatory Govt. Integrations:
                      </span>
                      <p className="font-medium text-foreground mt-0.5">
                        {intel?.mandatoryIntegrations || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "tech" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-muted/30 border border-border/50 space-y-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                      Existing Solutions &amp; Software Breakdown
                    </div>
                    <p className="whitespace-pre-line leading-relaxed text-foreground">
                      {intel?.existingSolutionSummary || "—"}
                    </p>
                    {intel?.existingSoftwareBreakdown && (
                      <div className="pt-2 border-t border-border/50">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground mb-1">
                          Software Stack Breakdown
                        </div>
                        <p className="whitespace-pre-line text-foreground">
                          {intel.existingSoftwareBreakdown}
                        </p>
                      </div>
                    )}
                    {intel?.verifiedReferences && (
                      <div className="pt-2 border-t border-border/50">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground mb-1">
                          Verified Sources
                        </div>
                        <p className="whitespace-pre-line text-[11px] text-primary">
                          {intel.verifiedReferences}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                      Proposed Solution / Software Scope
                    </div>
                    <p className="whitespace-pre-line leading-relaxed text-foreground font-medium">
                      {intel?.proposedSolutionScope || "No proposed software scope documented yet."}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "contacts" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {agency.contacts.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl border border-border/70 bg-muted/20 space-y-1 text-xs"
                    >
                      <div className="font-bold text-foreground">
                        {c.fullName || "Unnamed Focal Desk"}
                      </div>
                      <div className="text-[11px] text-primary font-semibold">{c.designation}</div>
                      {(c.mobile || c.landline) && (
                        <div className="flex items-center gap-1 pt-1 font-semibold">
                          <Phone className="size-3 text-emerald-500" />
                          {c.mobile || c.landline}
                        </div>
                      )}
                      {c.email && <div className="text-muted-foreground">{c.email}</div>}
                    </div>
                  ))}
                  {agency.contacts.length === 0 && (
                    <p className="text-xs text-muted-foreground">No focal contacts yet.</p>
                  )}
                </div>
              )}

              {activeTab === "dpps" && (
                <div className="space-y-2.5">
                  {agency.motherProjects.map((mp) => (
                    <div
                      key={mp.id}
                      className="p-3.5 rounded-xl border border-border/70 bg-muted/20 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-mono text-[10px] font-bold text-primary">
                          Code: {mp.adpProjectCode || "N/A"}
                        </span>
                        <div className="font-bold text-foreground">{mp.titleBn}</div>
                      </div>
                      <div className="text-right font-extrabold">
                        Software: ৳ {Number(mp.softwareAllocationLakh || 0).toLocaleString()} L
                      </div>
                    </div>
                  ))}
                  {agency.motherProjects.length === 0 && (
                    <p className="text-xs text-muted-foreground">No Mother DPPs linked yet.</p>
                  )}
                </div>
              )}

              {activeTab === "opps" && (
                <div className="space-y-2.5">
                  {agency.opportunities.map((o) => (
                    <div
                      key={o.id}
                      className="p-3.5 rounded-xl border border-border/70 bg-muted/20 flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-mono text-[10px] text-primary font-bold">
                          {o.opportunityCode} · {o.stage}
                        </div>
                        <div className="font-bold text-foreground">{o.titleEn}</div>
                        {o.whyNowTrigger && (
                          <div className="text-[11px] text-muted-foreground">{o.whyNowTrigger}</div>
                        )}
                      </div>
                      <div className="font-extrabold">
                        {Number(o.estimatedBudgetLakh || 0) > 0
                          ? `৳ ${Number(o.estimatedBudgetLakh).toLocaleString()} L`
                          : "Scope Est."}
                      </div>
                    </div>
                  ))}
                  {agency.opportunities.length === 0 && (
                    <p className="text-xs text-muted-foreground">No opportunities yet.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Full Agency Scope & 2026 Intelligence Edit Modal */}
      {editingIntel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-3xl max-h-[90vh] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">
                Edit Full Scope &amp; 2026 Intelligence ({agency?.shortCode || agency?.nameEn})
              </span>
              <button
                type="button"
                onClick={() => setEditingIntel(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveIntel.mutate();
              }}
              className="p-5 space-y-3 overflow-y-auto flex-1 text-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Priority Tier
                  </label>
                  <select
                    value={priorityTier}
                    onChange={(e) => setPriorityTier(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  >
                    <option value="">Select Tier</option>
                    <option value="Tier 1 - Hot">Tier 1 - Hot</option>
                    <option value="Tier 2 - Warm">Tier 2 - Warm</option>
                    <option value="Tier 3 - Watchlist">Tier 3 - Watchlist</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Pitch Stance
                  </label>
                  <select
                    value={pitchStance}
                    onChange={(e) => setPitchStance(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  >
                    {["QUICK_WIN", "HIGH_OPPORTUNITY", "POLICY_TAILWIND", "REVENUE_ONLY", "WATCHLIST", "DO_NOT_PITCH", "NEUTRAL"].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Digital Maturity
                  </label>
                  <input
                    value={digitalMaturity}
                    onChange={(e) => setDigitalMaturity(e.target.value)}
                    placeholder="e.g. Low (Manual/PDF/G-Forms)"
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Reusable Product Line
                  </label>
                  <input
                    value={reusableProductLine}
                    onChange={(e) => setReusableProductLine(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Procurement Path
                  </label>
                  <input
                    value={procurementPath}
                    onChange={(e) => setProcurementPath(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Funding Signal &amp; Budget Context
                  </label>
                  <input
                    value={fundingSignal}
                    onChange={(e) => setFundingSignal(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Mandatory Govt. Integrations
                  </label>
                  <input
                    value={mandatoryIntegrations}
                    onChange={(e) => setMandatoryIntegrations(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Service Area (Core Operations)
                </label>
                <textarea
                  rows={2}
                  value={serviceArea}
                  onChange={(e) => setServiceArea(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Proposed Solution / Software Scope
                </label>
                <textarea
                  rows={3}
                  value={proposedSolutionScope}
                  onChange={(e) => setProposedSolutionScope(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Existing Solution Summary
                </label>
                <textarea
                  rows={2}
                  value={existingSolutionSummary}
                  onChange={(e) => setExistingSolutionSummary(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-emerald-600">
                    Pitch Do (Recommended)
                  </label>
                  <input
                    value={pitchDo}
                    onChange={(e) => setPitchDo(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-rose-600">
                    Pitch Don&apos;t (Warning)
                  </label>
                  <input
                    value={pitchDont}
                    onChange={(e) => setPitchDont(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg bg-muted border border-border"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  2026 Reality Check &amp; Risks
                </label>
                <textarea
                  rows={2}
                  value={realityCheckNotes}
                  onChange={(e) => setRealityCheckNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingIntel(false)}
                  className="h-9 px-4 rounded-lg border border-border font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveIntel.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="size-3.5" />
                  <span>{saveIntel.isPending ? "Saving..." : "Save Full Scope"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
