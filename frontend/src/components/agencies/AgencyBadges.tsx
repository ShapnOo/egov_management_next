"use client";

import React from "react";

export function displayBilingual(
  en?: string | null,
  bn?: string | null,
  lang: "en" | "bn" | "dual" = "en",
): string {
  if (lang === "bn") return bn || en || "—";
  if (lang === "dual") return bn ? `${en || ""} (${bn})` : en || "—";
  return en || bn || "—";
}

export function PitchStanceBadge({ stance }: { stance?: string | null }) {
  const s = stance || "NEUTRAL";
  const map: Record<string, string> = {
    QUICK_WIN: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    HIGH_OPPORTUNITY: "bg-primary/15 text-primary border-primary/25",
    POLICY_TAILWIND: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/25",
    REVENUE_ONLY: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
    WATCHLIST: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/25",
    DO_NOT_PITCH: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25",
    NEUTRAL: "bg-muted text-muted-foreground border-border",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold border whitespace-nowrap ${
        map[s] || map.NEUTRAL
      }`}
    >
      {s.replaceAll("_", " ")}
    </span>
  );
}

export function PriorityTierBadge({ tier }: { tier?: string | null }) {
  if (!tier) return <span className="text-[10px] text-muted-foreground">—</span>;
  const lower = tier.toLowerCase();
  const cls = lower.includes("tier 1")
    ? "bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25"
    : lower.includes("tier 2")
      ? "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25"
      : "bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/25";

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9.5px] font-bold border whitespace-nowrap ${cls}`}>
      {tier}
    </span>
  );
}
