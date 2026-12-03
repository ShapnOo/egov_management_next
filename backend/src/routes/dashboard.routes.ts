import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/summary", authenticate, async (_req, res) => {
  const [
    totalMinistries,
    totalAgencies,
    totalContacts,
    totalTeamMembers,
    motherProjects,
    opportunities,
    intelligenceProfiles,
    productPitchLines,
    upcomingActivities,
  ] = await Promise.all([
    prisma.ministry.count({ where: { isActive: true } }),
    prisma.agency.count({ where: { deletedAt: null } }),
    prisma.agencyContact.count(),
    prisma.internalEmployee.count({ where: { workingStatus: "Working" } }),
    prisma.motherProject.findMany({
      select: {
        id: true,
        totalCostLakh: true,
        gobCostLakh: true,
        paCostLakh: true,
        softwareAllocationLakh: true,
      },
    }),
    prisma.opportunity.findMany({
      include: {
        agency: {
          select: {
            id: true,
            nameEn: true,
            nameBn: true,
            shortCode: true,
            ministry: { select: { nameEn: true, shortCode: true } },
          },
        },
        ownerEmployee: { select: { id: true, nameEn: true, jobTitleEn: true } },
      },
      orderBy: { estimatedBudgetLakh: "desc" },
    }),
    prisma.agencyIntelligence.findMany({
      include: {
        agency: {
          select: { id: true, nameEn: true, shortCode: true, mygovServiceCount: true },
        },
      },
    }),
    prisma.productPitchLine.findMany({
      select: { id: true, name: true, targetAgencies: true, pitchStrategy: true },
    }),
    prisma.activity.findMany({
      where: { isCompleted: false },
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
        opportunity: { select: { id: true, titleEn: true, opportunityCode: true } },
        employee: { select: { id: true, nameEn: true } },
      },
      orderBy: { nextFollowUpAt: "asc" },
      take: 6,
    }),
  ]);

  const totalMotherBudgetLakh = motherProjects.reduce(
    (sum, p) => sum + Number(p.totalCostLakh || 0),
    0,
  );
  const totalGobLakh = motherProjects.reduce((sum, p) => sum + Number(p.gobCostLakh || 0), 0);
  const totalPaLakh = motherProjects.reduce((sum, p) => sum + Number(p.paCostLakh || 0), 0);
  const totalSoftwareLakh = motherProjects.reduce(
    (sum, p) => sum + Number(p.softwareAllocationLakh || 0),
    0,
  );

  const activeOpps = opportunities.filter((o) => !["DROPPED", "AWARDED"].includes(o.stage));
  const activePipelineLakh = activeOpps.reduce(
    (sum, o) => sum + Number(o.estimatedBudgetLakh || 0),
    0,
  );

  const quickWinCount = intelligenceProfiles.filter(
    (i) => i.pitchStance === "QUICK_WIN" || i.pitchStance === "HIGH_OPPORTUNITY",
  ).length;
  const watchlistOrBlockedCount = intelligenceProfiles.filter(
    (i) => i.pitchStance === "WATCHLIST" || i.pitchStance === "DO_NOT_PITCH",
  ).length;

  // Pipeline stage breakdown for BarChart
  const stageOrder = [
    "IDENTIFIED",
    "QUALIFIED",
    "CONTACTED",
    "DEMO_PRESENTED",
    "PROPOSAL_SENT",
    "TENDER_EGP",
    "NEGOTIATION",
    "AWARDED",
  ] as const;

  const stageLabels: Record<string, string> = {
    IDENTIFIED: "Identified",
    QUALIFIED: "Qualified",
    CONTACTED: "Contacted",
    DEMO_PRESENTED: "Demo",
    PROPOSAL_SENT: "Proposal",
    TENDER_EGP: "e-GP",
    NEGOTIATION: "Negotiation",
    AWARDED: "Awarded",
  };

  const pipelineByStage = stageOrder.map((st) => {
    const matching = opportunities.filter((o) => o.stage === st);
    return {
      stage: stageLabels[st],
      count: matching.length,
      budgetLakh: Number(
        matching.reduce((s, o) => s + Number(o.estimatedBudgetLakh || 0), 0).toFixed(2),
      ),
    };
  });

  // Pitch Stance Mix for Donut Chart
  const stanceCounts: Record<string, number> = {};
  for (const item of intelligenceProfiles) {
    stanceCounts[item.pitchStance] = (stanceCounts[item.pitchStance] || 0) + 1;
  }

  const stanceMeta: Record<string, { label: string; color: string }> = {
    QUICK_WIN: { label: "Quick Win", color: "var(--success)" },
    HIGH_OPPORTUNITY: { label: "High Opportunity", color: "var(--primary)" },
    POLICY_TAILWIND: { label: "Policy Tailwind", color: "var(--info)" },
    REVENUE_ONLY: { label: "Revenue Pitch Only", color: "var(--warning)" },
    WATCHLIST: { label: "Watchlist", color: "var(--chart-3)" },
    DO_NOT_PITCH: { label: "Do Not Pitch (Scoped)", color: "var(--destructive)" },
    NEUTRAL: { label: "Neutral", color: "var(--muted-foreground)" },
  };

  const pitchStanceMix = Object.entries(stanceCounts).map(([key, value]) => ({
    key,
    name: stanceMeta[key]?.label || key,
    value,
    color: stanceMeta[key]?.color || "var(--chart-1)",
  }));

  // Risk & Pitch Guardrail Alerts
  const guardrailAlerts = intelligenceProfiles
    .filter((i) => i.pitchDont || i.riskLevel === "CRITICAL" || i.riskLevel === "HIGH")
    .slice(0, 6)
    .map((i) => ({
      agencyId: i.agency.id,
      agencyName: i.agency.nameEn,
      shortCode: i.agency.shortCode,
      pitchStance: i.pitchStance,
      riskLevel: i.riskLevel,
      pitchDo: i.pitchDo,
      pitchDont: i.pitchDont,
    }));

  res.json({
    success: true,
    data: {
      kpis: {
        totalMinistries,
        totalAgencies,
        totalContacts,
        totalTeamMembers,
        activeOpportunities: activeOpps.length,
        activePipelineLakh: Number(activePipelineLakh.toFixed(2)),
        motherProjectsCount: motherProjects.length,
        totalMotherBudgetLakh: Number(totalMotherBudgetLakh.toFixed(2)),
        totalGobLakh: Number(totalGobLakh.toFixed(2)),
        totalPaLakh: Number(totalPaLakh.toFixed(2)),
        totalSoftwareLakh: Number(totalSoftwareLakh.toFixed(2)),
        quickWinCount,
        watchlistOrBlockedCount,
        pendingFollowUps: upcomingActivities.length,
      },
      charts: {
        pipelineByStage,
        pitchStanceMix,
        budgetBreakdown: [
          { name: "GoB (Govt. of BD)", value: Number(totalGobLakh.toFixed(2)) },
          { name: "PA (Project Aid)", value: Number(totalPaLakh.toFixed(2)) },
          { name: "Software Allocation", value: Number(totalSoftwareLakh.toFixed(2)) },
        ],
      },
      topOpportunities: opportunities.slice(0, 7).map((o) => ({
        id: o.id,
        code: o.opportunityCode,
        titleEn: o.titleEn,
        agencyName: o.agency.nameEn,
        agencyShortCode: o.agency.shortCode,
        ministryShortCode: o.agency.ministry?.shortCode,
        stage: o.stage,
        priority: o.priority,
        rankOrder: o.rankOrder,
        whyNowTrigger: o.whyNowTrigger,
        recommendedFirstStep: o.recommendedFirstStep,
        estimatedBudgetLakh: Number(o.estimatedBudgetLakh || 0),
        probabilityPct: o.probabilityPct,
        ownerName: o.ownerEmployee?.nameEn || "Unassigned",
      })),
      productPitchLines,
      guardrailAlerts,
      upcomingActivities: upcomingActivities.map((a) => ({
        id: a.id,
        type: a.activityType,
        summary: a.summary,
        agencyName: a.agency?.nameEn || "General",
        agencyShortCode: a.agency?.shortCode,
        opportunityCode: a.opportunity?.opportunityCode,
        ownerName: a.employee?.nameEn || "Team",
        nextFollowUpAt: a.nextFollowUpAt,
      })),
    },
    error: null,
  });
});

export default router;
