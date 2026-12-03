"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Gavel, Save } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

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

export default function NewTenderPage() {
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

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-tender"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const { data: mpData } = useQuery({
    queryKey: ["mps-for-tender"],
    queryFn: () => apiFetch<{ motherProjects: MotherProjectOption[] }>("/mother-projects"),
    enabled: !!user,
  });

  const { data: teamData } = useQuery({
    queryKey: ["team-for-tender"],
    queryFn: () => apiFetch<{ employees: TeamOption[] }>("/team"),
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch("/opportunities", {
        method: "POST",
        body: JSON.stringify({
          titleEn,
          egpTenderId: egpTenderId || null,
          opportunityType,
          agencyId,
          motherProjectId: motherProjectId || null,
          estimatedBudgetLakh: estimatedBudgetLakh ? Number(estimatedBudgetLakh) : null,
          submissionDeadline: submissionDeadline || null,
          stage,
          priority,
          ownerEmployeeId: ownerEmployeeId || null,
          pitchAngle: pitchAngle || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tenders-list"] });
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      router.push("/tenders");
    },
    onError: (err) => {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save tender");
    },
  });

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 max-w-4xl w-full mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setErrorMsg(null);
              createMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link
                  href="/tenders"
                  className="h-9 px-3 rounded-lg border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </Link>
                <div>
                  <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                    <Gavel className="size-4.5 text-primary" />
                    New e-GP / DPP Tender Entry
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Add a new government tender or DPP software bid
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="h-9.5 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Save className="size-4" />
                <span>{createMutation.isPending ? "Saving..." : "Save Tender"}</span>
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-xs font-bold text-destructive">
                {errorMsg}
              </div>
            )}

            <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Tender / DPP Software Scope Title *
                  </label>
                  <input
                    required
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="e.g. Nationwide Cinema E-Ticketing & Box Office System"
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    e-GP Tender ID
                  </label>
                  <input
                    value={egpTenderId}
                    onChange={(e) => setEgpTenderId(e.target.value)}
                    placeholder="e.g. 1048291"
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Procuring Agency *
                  </label>
                  <select
                    required
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">-- Select Agency --</option>
                    {(agencyData?.agencies || []).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.shortCode ? `[${a.shortCode}] ` : ""}
                        {a.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Tender Type
                  </label>
                  <select
                    value={opportunityType}
                    onChange={(e) => setOpportunityType(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="E_GP_TENDER">e-GP Tender</option>
                    <option value="DPP_SOFTWARE">DPP Software Component</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Mother ADP Project (Optional)
                  </label>
                  <select
                    value={motherProjectId}
                    onChange={(e) => setMotherProjectId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">-- None --</option>
                    {(mpData?.motherProjects || []).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.adpProjectCode ? `[${m.adpProjectCode}] ` : ""}
                        {m.titleBn.slice(0, 45)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Est. Value (৳ Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={estimatedBudgetLakh}
                    onChange={(e) => setEstimatedBudgetLakh(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Submission Deadline
                  </label>
                  <input
                    type="date"
                    value={submissionDeadline}
                    onChange={(e) => setSubmissionDeadline(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="TENDER_EGP">TENDER EGP</option>
                    <option value="IDENTIFIED">IDENTIFIED</option>
                    <option value="QUALIFIED">QUALIFIED</option>
                    <option value="PROPOSAL_SENT">PROPOSAL SENT</option>
                    <option value="NEGOTIATION">NEGOTIATION</option>
                    <option value="AWARDED">AWARDED</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Lead Owner
                  </label>
                  <select
                    value={ownerEmployeeId}
                    onChange={(e) => setOwnerEmployeeId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">Unassigned</option>
                    {(teamData?.employees || []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Notes / Bid Strategy
                </label>
                <textarea
                  rows={3}
                  value={pitchAngle}
                  onChange={(e) => setPitchAngle(e.target.value)}
                  className="w-full p-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                />
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
