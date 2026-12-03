"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, RefreshCw, Sparkles } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatCards, type DashboardKpis } from "@/components/dashboard/StatCards";
import { PipelineStageChart, PitchStanceChart } from "@/components/dashboard/Charts";
import {
  TopOpportunitiesTable,
  GuardrailsAndFollowUps,
  type ProductPitchLineRow,
} from "@/components/dashboard/Panels";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface DashboardSummaryResponse {
  kpis: DashboardKpis;
  charts: {
    pipelineByStage: { stage: string; count: number; budgetLakh: number }[];
    pitchStanceMix: { key: string; name: string; value: number; color: string }[];
  };
  topOpportunities: {
    id: string;
    code: string;
    titleEn: string;
    agencyName: string;
    agencyShortCode?: string | null;
    ministryShortCode?: string | null;
    stage: string;
    priority: string;
    rankOrder?: number | null;
    whyNowTrigger?: string | null;
    estimatedBudgetLakh: number;
    probabilityPct: number;
    ownerName: string;
  }[];
  productPitchLines: ProductPitchLineRow[];
  guardrailAlerts: {
    agencyId: string;
    agencyName: string;
    shortCode?: string | null;
    pitchStance: string;
    riskLevel: string;
    pitchDo?: string | null;
    pitchDont?: string | null;
  }[];
  upcomingActivities: {
    id: string;
    type: string;
    summary: string;
    agencyName: string;
    agencyShortCode?: string | null;
    opportunityCode?: string | null;
    ownerName: string;
    nextFollowUpAt?: string | null;
  }[];
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["dashboard-summary"],
    queryFn: () => apiFetch<DashboardSummaryResponse>("/dashboard/summary"),
    enabled: !!user,
  });

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="flex items-center gap-2.5 text-xs font-bold text-muted-foreground">
          <RefreshCw className="size-4 animate-spin text-primary" />
          <span>Loading CRIPTON e-Gov Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground transition-colors duration-300">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          alertCount={data?.guardrailAlerts.length || 0}
        />

        <div className="p-3.5 md:p-4.5 lg:p-5 space-y-4 lg:space-y-5">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border border-border/60 rounded-2xl p-3 px-4 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <LayoutDashboard className="size-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-foreground">
                  e-Governance Command Dashboard
                </div>
                <div className="text-[10px] text-muted-foreground font-medium">
                  Live PostgreSQL analytics across Ministries, DPPs &amp; 2026 Agency Intelligence
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => refetch()}
                className="h-8 px-3 rounded-xl border border-border/70 bg-background hover:bg-muted text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className={`size-3.5 text-primary ${isFetching ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <span className="h-8 px-3 rounded-xl bg-primary/10 text-primary font-bold text-xs flex items-center gap-1.5">
                <Sparkles className="size-3.5" />
                Step 1 Active
              </span>
            </div>
          </div>

          {isLoading || !data ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-lg bg-card border border-border/60 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              {/* Key Metrics Row */}
              <div className="space-y-2">
                <div className="border-b border-border/40 pb-1.5">
                  <h2 className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground/75">
                    e-Governance Quick Stats
                  </h2>
                </div>
                <StatCards kpis={data.kpis} />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-3.5 lg:gap-4.5">
                <PipelineStageChart data={data.charts.pipelineByStage} />
                <PitchStanceChart data={data.charts.pitchStanceMix} />
              </div>

              {/* Operations & Guardrails Row */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-3.5 lg:gap-4.5">
                <TopOpportunitiesTable rows={data.topOpportunities} />
                <GuardrailsAndFollowUps
                  alerts={data.guardrailAlerts}
                  activities={data.upcomingActivities}
                />
              </div>

              {/* Reusable Product Pitch Matrix (from MoIB_Agency_Software_Scope_Analysis_Final-v2.xlsx) */}
              {data.productPitchLines?.length > 0 && (
                <div className="rounded-lg bg-card border border-border/70 p-4 shadow-xs">
                  <div className="mb-3">
                    <h3 className="font-bold tracking-tight text-[13px] text-foreground">
                      Reusable Product Pitch Lines
                    </h3>
                    <p className="text-xs text-muted-foreground/80 mt-0.5">
                      Core product lines &amp; target agencies imported from your Product Pitch Matrix
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2.5">
                    {data.productPitchLines.map((pl) => (
                      <div
                        key={pl.id}
                        className="p-3 rounded-xl border border-border/60 bg-muted/25 hover:border-primary/40 transition-colors"
                      >
                        <div className="text-xs font-extrabold text-foreground leading-snug">
                          {pl.name}
                        </div>
                        {pl.targetAgencies && (
                          <div className="text-[10px] font-bold text-primary mt-1">
                            Targets: {pl.targetAgencies}
                          </div>
                        )}
                        {pl.pitchStrategy && (
                          <p className="text-[10.5px] text-muted-foreground mt-1.5 line-clamp-3">
                            {pl.pitchStrategy}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <footer className="pt-3 pb-1 text-center text-[10px] font-medium text-muted-foreground/60 border-t border-border/20">
            © 2026 CRIPTON e-Governance Management System — Pakiza Software Limited
          </footer>
        </div>
      </main>
    </div>
  );
}
