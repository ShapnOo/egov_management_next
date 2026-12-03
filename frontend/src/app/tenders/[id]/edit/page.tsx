"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Gavel, Save, Trash2 } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface TenderDetail {
  id: string;
  opportunityCode: string;
  titleEn: string;
  egpTenderId?: string | null;
  opportunityType: string;
  agencyId: string;
  motherProjectId?: string | null;
  estimatedBudgetLakh?: string | null;
  submissionDeadline?: string | null;
  stage: string;
  priority: string;
  ownerEmployeeId?: string | null;
  pitchAngle?: string | null;
}

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

interface MotherProjectOption {
  id: string;
  adpProjectCode?: string | null;
  titleBn: string;
}

interface TeamOption {
  id: string;
  nameEn: string;
}

export default function EditTenderPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [titleEn, setTitleEn] = useState("");
  const [egpTenderId, setEgpTenderId] = useState("");
  const [opportunityType, setOpportunityType] = useState("E_GP_TENDER");
  const [agencyId, setAgencyId] = useState("");
  const [motherProjectId, setMotherProjectId] = useState("");
  const [estimatedBudgetLakh, setEstimatedBudgetLakh] = useState("");
  const [submissionDeadline, setSubmissionDeadline] = useState("");
  const [stage, setStage] = useState("TENDER_EGP");
  const [priority, setPriority] = useState("HIGH");
  const [ownerEmployeeId, setOwnerEmployeeId] = useState("");
  const [pitchAngle, setPitchAngle] = useState("");

  const { data: tenderData, isLoading } = useQuery({
    queryKey: ["tender-detail", id],
    queryFn: () => apiFetch<{ tender: TenderDetail }>(`/tenders/${id}`),
    enabled: !!user && !!id,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-tender-edit"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const { data: mpData } = useQuery({
    queryKey: ["mps-for-tender-edit"],
    queryFn: () => apiFetch<{ motherProjects: MotherProjectOption[] }>("/mother-projects"),
    enabled: !!user,
  });

  const { data: teamData } = useQuery({
    queryKey: ["team-for-tender-edit"],
    queryFn: () => apiFetch<{ employees: TeamOption[] }>("/team"),
    enabled: !!user,
  });

  useEffect(() => {
    const t = tenderData?.tender;
    if (!t) return;
    setTitleEn(t.titleEn || "");
    setEgpTenderId(t.egpTenderId || "");
    setOpportunityType(t.opportunityType || "E_GP_TENDER");
    setAgencyId(t.agencyId || "");
    setMotherProjectId(t.motherProjectId || "");
    setEstimatedBudgetLakh(t.estimatedBudgetLakh ? String(t.estimatedBudgetLakh) : "");
    setSubmissionDeadline(t.submissionDeadline ? t.submissionDeadline.slice(0, 10) : "");
    setStage(t.stage || "TENDER_EGP");
    setPriority(t.priority || "HIGH");
    setOwnerEmployeeId(t.ownerEmployeeId || "");
    setPitchAngle(t.pitchAngle || "");
  }, [tenderData]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/opportunities/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          titleEn: titleEn.trim(),
          egpTenderId: egpTenderId.trim() || null,
          opportunityType,
          agencyId,
          motherProjectId: motherProjectId || null,
          estimatedBudgetLakh: estimatedBudgetLakh ? Number(estimatedBudgetLakh) : null,
          submissionDeadline: submissionDeadline || null,
          stage,
          priority,
          ownerEmployeeId: ownerEmployeeId || null,
          pitchAngle: pitchAngle.trim() || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenders-list"] });
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      router.push("/tenders");
    },
    onError: (err: Error) => setErrorMsg(err.message || "Failed to update tender"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiFetch(`/opportunities/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenders-list"] });
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      router.push("/tenders");
    },
    onError: (err: Error) => setErrorMsg(err.message || "Failed to delete tender"),
  });

  if (authLoading || !user) return null;

  const canDelete = user.role === "SUPER_ADMIN" || user.role === "EGOV_MANAGER";

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-6 max-w-4xl w-full mx-auto space-y-4">
          <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/tenders"
                className="size-9 rounded-xl border border-border hover:bg-muted grid place-items-center"
              >
                <ArrowLeft className="size-4" />
              </Link>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {tenderData?.tender?.egpTenderId || tenderData?.tender?.opportunityCode || "Tender"}
                </div>
                <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                  <Gavel className="size-4.5 text-primary" />
                  <span>Edit e-GP / DPP Tender</span>
                </h1>
              </div>
            </div>

            {canDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Delete this tender permanently?")) {
                    deleteMutation.mutate();
                  }
                }}
                disabled={deleteMutation.isPending}
                className="h-9 px-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 hover:bg-rose-600 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="size-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-600">
              {errorMsg}
            </div>
          )}

          {isLoading ? (
            <div className="bg-card rounded-xl border border-border/80 p-8 text-center text-xs text-muted-foreground">
              Loading tender...
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setErrorMsg(null);
                updateMutation.mutate();
              }}
              className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Tender / Software Scope Title *
                  </label>
                  <input
                    required
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    e-GP Tender ID
                  </label>
                  <input
                    value={egpTenderId}
                    onChange={(e) => setEgpTenderId(e.target.value)}
                    placeholder="e.g. 982341"
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Opportunity Type
                  </label>
                  <select
                    value={opportunityType}
                    onChange={(e) => setOpportunityType(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="E_GP_TENDER">e-GP Tender</option>
                    <option value="DPP_SOFTWARE">DPP Software Component</option>
                    <option value="UNSOLICITED_PITCH">Unsolicited Pitch</option>
                    <option value="DIRECT_PROCUREMENT">Direct Procurement</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Procuring Agency *
                  </label>
                  <select
                    required
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">Select agency...</option>
                    {(agencyData?.agencies || []).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.shortCode ? `${a.shortCode} — ${a.nameEn}` : a.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Mother ADP Project
                  </label>
                  <select
                    value={motherProjectId}
                    onChange={(e) => setMotherProjectId(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">None</option>
                    {(mpData?.motherProjects || []).map((mp) => (
                      <option key={mp.id} value={mp.id}>
                        {mp.adpProjectCode ? `${mp.adpProjectCode} — ` : ""}
                        {mp.titleBn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Est. Budget (৳ Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={estimatedBudgetLakh}
                    onChange={(e) => setEstimatedBudgetLakh(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Submission Deadline
                  </label>
                  <input
                    type="date"
                    value={submissionDeadline}
                    onChange={(e) => setSubmissionDeadline(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="IDENTIFIED">IDENTIFIED</option>
                    <option value="QUALIFIED">QUALIFIED</option>
                    <option value="TENDER_EGP">TENDER EGP</option>
                    <option value="PROPOSAL_SENT">PROPOSAL SENT</option>
                    <option value="NEGOTIATION">NEGOTIATION</option>
                    <option value="AWARDED">AWARDED</option>
                    <option value="LOST">LOST</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Lead Owner
                  </label>
                  <select
                    value={ownerEmployeeId}
                    onChange={(e) => setOwnerEmployeeId(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">Unassigned</option>
                    {(teamData?.employees || []).map((tm) => (
                      <option key={tm.id} value={tm.id}>
                        {tm.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Technical / Bid Notes
                  </label>
                  <textarea
                    rows={3}
                    value={pitchAngle}
                    onChange={(e) => setPitchAngle(e.target.value)}
                    className="w-full mt-1 p-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-border/60 flex items-center justify-end gap-2">
                <Link
                  href="/tenders"
                  className="h-9 px-4 rounded-xl border border-border hover:bg-muted text-xs font-semibold inline-flex items-center"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="h-9 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="size-3.5" />
                  <span>{updateMutation.isPending ? "Saving..." : "Save Tender"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
