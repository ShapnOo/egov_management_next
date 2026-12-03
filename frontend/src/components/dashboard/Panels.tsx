"use client";

import React from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

interface OpportunityRow {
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
}

export interface ProductPitchLineRow {
  id: string;
  name: string;
  targetAgencies?: string | null;
  pitchStrategy?: string | null;
}

interface GuardrailAlert {
  agencyId: string;
  agencyName: string;
  shortCode?: string | null;
  pitchStance: string;
  riskLevel: string;
  pitchDo?: string | null;
  pitchDont?: string | null;
}

interface ActivityRow {
  id: string;
  type: string;
  summary: string;
  agencyName: string;
  agencyShortCode?: string | null;
  opportunityCode?: string | null;
  ownerName: string;
  nextFollowUpAt?: string | null;
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    CRITICAL: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25",
    HIGH: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
    MEDIUM: "bg-primary/10 text-primary border-primary/20",
    LOW: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${styles[priority] || styles.LOW}`}
    >
      {priority}
    </span>
  );
}

export function TopOpportunitiesTable({ rows }: { rows: OpportunityRow[] }) {
  return (
    <div className="rounded-lg bg-card border border-border/70 shadow-xs xl:col-span-2 overflow-hidden transition-all duration-300 hover:shadow-md relative group">
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary/10 via-primary/30 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="flex items-center justify-between p-4 border-b border-border/55">
        <div>
          <h3 className="font-bold tracking-tight text-[13px] text-foreground">
            Top Software Opportunities
          </h3>
          <p className="text-xs text-muted-foreground/80 mt-0.5">
            Highest-value DPP components &amp; direct agency pitches
          </p>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-primary/10 text-primary">
          Live PostgreSQL
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[10px] uppercase tracking-wider text-muted-foreground/70 border-b border-border/40 bg-muted/30">
              <th className="px-4 py-2.5 font-bold">Opportunity</th>
              <th className="px-4 py-2.5 font-bold">Agency</th>
              <th className="px-4 py-2.5 font-bold">Stage</th>
              <th className="px-4 py-2.5 font-bold">Budget</th>
              <th className="px-4 py-2.5 font-bold">Priority</th>
              <th className="px-4 py-2.5 font-bold">Owner</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                className="border-t border-border/45 hover:bg-muted/40 transition-colors"
              >
                <td className="px-4 py-2.5">
                  <div className="font-semibold text-foreground text-xs">
                    {r.rankOrder ? `#${r.rankOrder} · ` : ""}
                    {r.titleEn}
                  </div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    {r.code}
                    {r.whyNowTrigger ? ` · ${r.whyNowTrigger.slice(0, 65)}...` : ""}
                  </div>
                </td>
                <td className="px-4 py-2.5">
                  <span className="text-xs font-bold text-primary">
                    {r.agencyShortCode || r.agencyName}
                  </span>
                  {r.ministryShortCode && (
                    <span className="block text-[9.5px] text-muted-foreground">
                      {r.ministryShortCode}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted text-[10px] font-bold text-foreground">
                    <Clock className="size-2.5 text-primary" />
                    {r.stage.replaceAll("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-xs font-extrabold text-foreground whitespace-nowrap">
                  {r.estimatedBudgetLakh > 0
                    ? `৳ ${r.estimatedBudgetLakh.toLocaleString()} L`
                    : "Scope Est."}
                </td>
                <td className="px-4 py-2.5">
                  <PriorityBadge priority={r.priority} />
                </td>
                <td className="px-4 py-2.5 text-xs font-medium text-muted-foreground whitespace-nowrap">
                  {r.ownerName}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function GuardrailsAndFollowUps({
  alerts,
  activities,
}: {
  alerts: GuardrailAlert[];
  activities: ActivityRow[];
}) {
  return (
    <div className="space-y-4">
      {/* Pitch Guardrails Panel */}
      <div className="rounded-lg bg-card border border-border/70 p-4 shadow-xs relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold tracking-tight text-[13px] text-foreground flex items-center gap-1.5">
              <ShieldAlert className="size-4 text-rose-500" />
              2026 Pitch Guardrails
            </h3>
            <p className="text-xs text-muted-foreground/80 mt-0.5">
              Critical reality checks before approaching agencies
            </p>
          </div>
        </div>
        <div className="space-y-2.5">
          {alerts.map((a) => (
            <div
              key={a.agencyId}
              className={`p-3 rounded-xl border text-xs ${
                a.pitchStance === "DO_NOT_PITCH"
                  ? "bg-rose-500/8 border-rose-500/25"
                  : "bg-amber-500/8 border-amber-500/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-foreground">
                  {a.agencyName} {a.shortCode ? `(${a.shortCode})` : ""}
                </span>
                <span
                  className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                    a.pitchStance === "DO_NOT_PITCH"
                      ? "bg-rose-500 text-white"
                      : "bg-amber-500 text-white"
                  }`}
                >
                  {a.pitchStance.replaceAll("_", " ")}
                </span>
              </div>
              {a.pitchDont && (
                <p className="mt-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400 flex items-start gap-1.5">
                  <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                  <span>{a.pitchDont}</span>
                </p>
              )}
              {a.pitchDo && (
                <p className="mt-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 flex items-start gap-1.5">
                  <CheckCircle2 className="size-3.5 shrink-0 mt-0.5" />
                  <span>{a.pitchDo}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Follow-Ups Panel */}
      <div className="rounded-lg bg-card border border-border/70 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold tracking-tight text-[13px] text-foreground flex items-center gap-1.5">
              <CalendarClock className="size-4 text-primary" />
              Upcoming Follow-Ups
            </h3>
            <p className="text-xs text-muted-foreground/80 mt-0.5">Next scheduled team actions</p>
          </div>
          <Sparkles className="size-4 text-primary/60" />
        </div>
        <ul className="space-y-2">
          {activities.map((act) => (
            <li
              key={act.id}
              className="p-2.5 rounded-xl bg-muted/40 border border-border/50 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-primary">
                  {act.agencyShortCode || act.agencyName} · {act.type}
                </span>
                {act.nextFollowUpAt && (
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    {new Date(act.nextFollowUpAt).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </span>
                )}
              </div>
              <p className="text-[11px] font-semibold text-foreground mt-1 leading-snug">
                {act.summary}
              </p>
              <div className="text-[10px] text-muted-foreground mt-1">Owner: {act.ownerName}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
