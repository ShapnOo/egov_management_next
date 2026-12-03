"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, FolderKanban, Save, Trash2 } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface OpportunityDetail {
  id: string;
  opportunityCode: string;
  titleEn: string;
  agencyId: string;
  ownerEmployeeId?: string | null;
  estimatedBudgetLakh?: string | null;
  probabilityPct: number;
  priority: string;
  stage: string;
  rankOrder?: number | null;
  whyNowTrigger?: string | null;
  recommendedFirstStep?: string | null;
  pitchAngle?: string | null;
}

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

interface TeamOption {
  id: string;
  nameEn: string;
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
  "LOST",
];

export default function EditOpportunityPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [titleEn, setTitleEn] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [ownerEmployeeId, setOwnerEmployeeId] = useState("");
  const [estimatedBudgetLakh, setEstimatedBudgetLakh] = useState("");
  const [probabilityPct, setProbabilityPct] = useState("40");
  const [priority, setPriority] = useState("HIGH");
  const [stage, setStage] = useState("QUALIFIED");
  const [whyNowTrigger, setWhyNowTrigger] = useState("");
  const [recommendedFirstStep, setRecommendedFirstStep] = useState("");
  const [pitchAngle, setPitchAngle] = useState("");

  const { data: oppData, isLoading } = useQuery({
    queryKey: ["opportunity-detail", id],
    queryFn: () => apiFetch<{ opportunity: OpportunityDetail }>(`/opportunities/${id}`),
    enabled: !!user && !!id,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-opp-edit"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const { data: teamData } = useQuery({
    queryKey: ["team-for-opp-edit"],
    queryFn: () => apiFetch<{ employees: TeamOption[] }>("/team"),
    enabled: !!user,
  });

  useEffect(() => {
    const o = oppData?.opportunity;
    if (!o) return;
    setTitleEn(o.titleEn || "");
    setAgencyId(o.agencyId || "");
    setOwnerEmployeeId(o.ownerEmployeeId || "");
    setEstimatedBudgetLakh(o.estimatedBudgetLakh ? String(o.estimatedBudgetLakh) : "");
    setProbabilityPct(String(o.probabilityPct ?? 40));
    setPriority(o.priority || "HIGH");
    setStage(o.stage || "QUALIFIED");
    setWhyNowTrigger(o.whyNowTrigger || "");
    setRecommendedFirstStep(o.recommendedFirstStep || "");
    setPitchAngle(o.pitchAngle || "");
  }, [oppData]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/opportunities/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          titleEn: titleEn.trim(),
          agencyId,
          ownerEmployeeId: ownerEmployeeId || null,
          estimatedBudgetLakh: estimatedBudgetLakh ? Number(estimatedBudgetLakh) : null,
          probabilityPct: Number(probabilityPct || 40),
          priority,
          stage,
          whyNowTrigger: whyNowTrigger.trim() || null,
          recommendedFirstStep: recommendedFirstStep.trim() || null,
          pitchAngle: pitchAngle.trim() || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["opportunity-detail", id] });
      router.push("/opportunities");
    },
    onError: (err: Error) => setErrorMsg(err.message || "Failed to update opportunity"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiFetch(`/opportunities/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      router.push("/opportunities");
    },
    onError: (err: Error) => setErrorMsg(err.message || "Failed to delete opportunity"),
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
                href="/opportunities"
                className="size-9 rounded-xl border border-border hover:bg-muted grid place-items-center"
              >
                <ArrowLeft className="size-4" />
              </Link>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  {oppData?.opportunity?.opportunityCode || "Opportunity"}
                </div>
                <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                  <FolderKanban className="size-4.5 text-primary" />
                  <span>Edit Software Opportunity</span>
                </h1>
              </div>
            </div>

            {canDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Delete this opportunity permanently?")) {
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
              Loading opportunity...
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
                    Opportunity Title *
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
                    Lead Owner
                  </label>
                  <select
                    value={ownerEmployeeId}
                    onChange={(e) => setOwnerEmployeeId(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">Unassigned</option>
                    {(teamData?.employees || []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nameEn}
                      </option>
                    ))}
                  </select>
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
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Estimated Budget (৳ Lakh)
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
                    Win Probability (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={probabilityPct}
                    onChange={(e) => setProbabilityPct(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Why Now Trigger
                  </label>
                  <textarea
                    rows={2}
                    value={whyNowTrigger}
                    onChange={(e) => setWhyNowTrigger(e.target.value)}
                    className="w-full mt-1 p-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Pitch Angle / Solution Fit
                  </label>
                  <textarea
                    rows={2}
                    value={pitchAngle}
                    onChange={(e) => setPitchAngle(e.target.value)}
                    className="w-full mt-1 p-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Recommended First Step
                  </label>
                  <textarea
                    rows={2}
                    value={recommendedFirstStep}
                    onChange={(e) => setRecommendedFirstStep(e.target.value)}
                    className="w-full mt-1 p-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-border/60 flex items-center justify-end gap-2">
                <Link
                  href="/opportunities"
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
                  <span>{updateMutation.isPending ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
