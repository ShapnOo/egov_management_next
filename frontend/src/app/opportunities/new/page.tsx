"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, FolderKanban, Save } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
  intelligence?: { pitchDont?: string | null } | null;
}

interface TeamOption {
  id: string;
  nameEn: string;
}

export default function NewOpportunityPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [titleEn, setTitleEn] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [ownerEmployeeId, setOwnerEmployeeId] = useState("");
  const [budget, setBudget] = useState("");
  const [priority, setPriority] = useState("HIGH");
  const [stage, setStage] = useState("QUALIFIED");
  const [whyNow, setWhyNow] = useState("");
  const [recommendedFirstStep, setRecommendedFirstStep] = useState("");

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-opp"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const { data: teamData } = useQuery({
    queryKey: ["team-for-opp"],
    queryFn: () => apiFetch<{ employees: TeamOption[] }>("/team"),
    enabled: !!user,
  });

  const selectedAgency = useMemo(
    () => (agencyData?.agencies || []).find((a) => a.id === agencyId),
    [agencyData, agencyId],
  );

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch("/opportunities", {
        method: "POST",
        body: JSON.stringify({
          titleEn,
          agencyId,
          ownerEmployeeId: ownerEmployeeId || null,
          estimatedBudgetLakh: budget ? Number(budget) : null,
          priority,
          stage,
          whyNowTrigger: whyNow || null,
          recommendedFirstStep: recommendedFirstStep || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      router.push("/opportunities");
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
              createMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link
                  href="/opportunities"
                  className="h-9 px-3 rounded-lg border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </Link>
                <div>
                  <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                    <FolderKanban className="size-4.5 text-primary" />
                    New Software Opportunity
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Create a tracked pipeline lead with automatic Pitch Guardrail check
                  </p>
                </div>
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="h-9.5 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Save className="size-4" />
                <span>{createMutation.isPending ? "Creating..." : "Create Opportunity"}</span>
              </button>
            </div>

            <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Target Agency *
                </label>
                <select
                  required
                  value={agencyId}
                  onChange={(e) => setAgencyId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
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
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-600 flex items-start gap-2">
                  <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                  <span>Guardrail Warning: {selectedAgency.intelligence.pitchDont}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Opportunity / Software Title *
                </label>
                <input
                  required
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. Digital Ad Billing & Circulation ERP"
                  className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Budget (৳ Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  >
                    <option value="IDENTIFIED">IDENTIFIED</option>
                    <option value="QUALIFIED">QUALIFIED</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="DEMO_PRESENTED">DEMO PRESENTED</option>
                    <option value="PROPOSAL_SENT">PROPOSAL SENT</option>
                    <option value="TENDER_EGP">TENDER EGP</option>
                    <option value="NEGOTIATION">NEGOTIATION</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    PSL Owner
                  </label>
                  <select
                    value={ownerEmployeeId}
                    onChange={(e) => setOwnerEmployeeId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  >
                    <option value="">Unassigned</option>
                    {(teamData?.employees || []).map((tm) => (
                      <option key={tm.id} value={tm.id}>
                        {tm.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Why Now (2026 Trigger)
                  </label>
                  <textarea
                    rows={3}
                    value={whyNow}
                    onChange={(e) => setWhyNow(e.target.value)}
                    className="w-full p-3 rounded-xl bg-muted border border-border outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Recommended First Step
                  </label>
                  <textarea
                    rows={3}
                    value={recommendedFirstStep}
                    onChange={(e) => setRecommendedFirstStep(e.target.value)}
                    className="w-full p-3 rounded-xl bg-muted border border-border outline-none"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
