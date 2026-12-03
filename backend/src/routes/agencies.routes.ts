import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const agencySchema = z.object({
  ministryId: z.string().uuid().optional().nullable(),
  nameEn: z.string().min(2),
  nameBn: z.string().optional().nullable(),
  shortCode: z.string().max(30).optional().nullable(),
  entityType: z
    .enum([
      "MINISTRY_HQ",
      "DIRECTORATE",
      "CORPORATION",
      "COMMISSION",
      "TRUST",
      "INSTITUTE",
      "AUTONOMOUS",
      "PRIVATE",
    ])
    .default("DIRECTORATE"),
  statusLabel: z.string().optional().nullable(),
  portalUrl: z.string().optional().nullable(),
  allPortalUrls: z.string().optional().nullable(),
  headquartersAddress: z.string().optional().nullable(),
  mygovServiceCount: z.number().int().min(0).default(0),
  mygovIntegrationLabel: z.string().optional().nullable(),
  targetProcuringOffice: z.string().optional().nullable(),
});

const intelligenceSchema = z.object({
  serviceArea: z.string().optional().nullable(),
  existingSolutionSummary: z.string().optional().nullable(),
  existingSoftwareBreakdown: z.string().optional().nullable(),
  verifiedReferences: z.string().optional().nullable(),
  proposedSolutionScope: z.string().optional().nullable(),
  reusableProductLine: z.string().optional().nullable(),
  priorityTier: z.string().optional().nullable(),
  digitalMaturity: z.string().optional().nullable(),
  fundingSignal: z.string().optional().nullable(),
  procurementPath: z.string().optional().nullable(),
  mandatoryIntegrations: z.string().optional().nullable(),
  realityCheckNotes: z.string().optional().nullable(),
  pitchStance: z
    .enum([
      "QUICK_WIN",
      "HIGH_OPPORTUNITY",
      "POLICY_TAILWIND",
      "REVENUE_ONLY",
      "WATCHLIST",
      "DO_NOT_PITCH",
      "NEUTRAL",
    ])
    .optional(),
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  pitchDo: z.string().optional().nullable(),
  pitchDont: z.string().optional().nullable(),
});

// GET /api/v1/agencies (with filters for directory & 2026 intelligence matrix)
router.get("/", authenticate, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const ministryId = String(req.query.ministryId || "").trim();
  const pitchStance = String(req.query.pitchStance || "").trim();
  const priorityTier = String(req.query.priorityTier || "").trim();
  const entityType = String(req.query.entityType || "").trim();
  const mygovZero = req.query.mygovZero === "true";

  const where: Prisma.AgencyWhereInput = {
    deletedAt: null,
  };

  if (q) {
    where.OR = [
      { nameEn: { contains: q, mode: "insensitive" } },
      { nameBn: { contains: q, mode: "insensitive" } },
      { shortCode: { contains: q, mode: "insensitive" } },
      { targetProcuringOffice: { contains: q, mode: "insensitive" } },
      { intelligence: { proposedSolutionScope: { contains: q, mode: "insensitive" } } },
      { intelligence: { realityCheckNotes: { contains: q, mode: "insensitive" } } },
    ];
  }

  if (ministryId && ministryId !== "ALL") where.ministryId = ministryId;
  if (entityType && entityType !== "ALL") {
    where.entityType = entityType as Prisma.AgencyWhereInput["entityType"];
  }
  if (mygovZero) where.mygovServiceCount = 0;

  if ((pitchStance && pitchStance !== "ALL") || (priorityTier && priorityTier !== "ALL")) {
    where.intelligence = {
      ...(pitchStance && pitchStance !== "ALL"
        ? { pitchStance: pitchStance as Prisma.AgencyIntelligenceWhereInput["pitchStance"] }
        : {}),
      ...(priorityTier && priorityTier !== "ALL"
        ? { priorityTier: { contains: priorityTier, mode: "insensitive" } }
        : {}),
    };
  }

  const agencies = await prisma.agency.findMany({
    where,
    include: {
      ministry: { select: { id: true, nameEn: true, nameBn: true, shortCode: true } },
      intelligence: true,
      solutions: {
        include: { software: { select: { id: true, name: true, category: true, isModernizationSignal: true } } },
      },
      _count: {
        select: {
          contacts: true,
          motherProjects: true,
          opportunities: true,
        },
      },
    },
    orderBy: [{ nameEn: "asc" }],
  });

  res.json({
    success: true,
    data: { agencies },
    meta: { page: 1, limit: agencies.length, total: agencies.length, totalPages: 1 },
    error: null,
  });
});

// POST /api/v1/agencies/scope-entry — Single-call create for Agency + Full Scope Intelligence
router.post(
  "/scope-entry",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST", "BD_EXECUTIVE"),
  async (req, res) => {
    const b = req.body || {};
    const nameEn = String(b.nameEn || "").trim();
    if (!nameEn) {
      res.status(400).json({ success: false, data: null, error: "Agency / Organization is required" });
      return;
    }

    const allPortalUrls = b.allPortalUrls ? String(b.allPortalUrls).trim() : null;
    const portalUrl = allPortalUrls ? allPortalUrls.split("\n")[0].trim() : null;
    const mygovLabel = b.mygovIntegrationLabel ? String(b.mygovIntegrationLabel).trim() : null;
    const m = mygovLabel ? mygovLabel.match(/(\d+)/) : null;
    const mygovServiceCount = m ? parseInt(m[1], 10) : 0;

    const agency = await prisma.agency.create({
      data: {
        ministryId: b.ministryId || null,
        nameEn,
        shortCode: b.shortCode ? String(b.shortCode).trim() : null,
        statusLabel: b.statusLabel ? String(b.statusLabel).trim() : "Active Agency",
        portalUrl,
        allPortalUrls,
        mygovIntegrationLabel: mygovLabel,
        mygovServiceCount,
        targetProcuringOffice: b.targetProcuringOffice ? String(b.targetProcuringOffice).trim() : null,
        intelligence: {
          create: {
            serviceArea: b.serviceArea || null,
            existingSolutionSummary: b.existingSolutionSummary || null,
            verifiedReferences: b.verifiedReferences || null,
            proposedSolutionScope: b.proposedSolutionScope || null,
            reusableProductLine: b.reusableProductLine || null,
            priorityTier: b.priorityTier || null,
            digitalMaturity: b.digitalMaturity || null,
            fundingSignal: b.fundingSignal || null,
            procurementPath: b.procurementPath || null,
            mandatoryIntegrations: b.mandatoryIntegrations || null,
            realityCheckNotes: b.realityCheckNotes || null,
            pitchStance: b.pitchStance || "NEUTRAL",
          },
        },
      },
      include: { ministry: true, intelligence: true },
    });

    res.status(201).json({ success: true, data: { agency }, error: null });
  },
);

// PUT /api/v1/agencies/scope-entry/:id — Single-call update for Agency + Full Scope Intelligence
router.put(
  "/scope-entry/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST", "BD_EXECUTIVE"),
  async (req, res) => {
    const id = String(req.params.id);
    const b = req.body || {};
    const allPortalUrls = b.allPortalUrls !== undefined ? (b.allPortalUrls ? String(b.allPortalUrls).trim() : null) : undefined;
    const portalUrl = allPortalUrls !== undefined ? (allPortalUrls ? allPortalUrls.split("\n")[0].trim() : null) : undefined;
    const mygovLabel = b.mygovIntegrationLabel !== undefined ? (b.mygovIntegrationLabel ? String(b.mygovIntegrationLabel).trim() : null) : undefined;
    const m = mygovLabel ? mygovLabel.match(/(\d+)/) : null;

    const agency = await prisma.agency.update({
      where: { id },
      data: {
        nameEn: b.nameEn ? String(b.nameEn).trim() : undefined,
        statusLabel: b.statusLabel !== undefined ? b.statusLabel : undefined,
        portalUrl,
        allPortalUrls,
        mygovIntegrationLabel: mygovLabel,
        mygovServiceCount: mygovLabel !== undefined ? (m ? parseInt(m[1], 10) : 0) : undefined,
        targetProcuringOffice: b.targetProcuringOffice !== undefined ? b.targetProcuringOffice : undefined,
        intelligence: {
          upsert: {
            update: {
              serviceArea: b.serviceArea ?? null,
              existingSolutionSummary: b.existingSolutionSummary ?? null,
              verifiedReferences: b.verifiedReferences ?? null,
              proposedSolutionScope: b.proposedSolutionScope ?? null,
              reusableProductLine: b.reusableProductLine ?? null,
              priorityTier: b.priorityTier ?? null,
              digitalMaturity: b.digitalMaturity ?? null,
              fundingSignal: b.fundingSignal ?? null,
              procurementPath: b.procurementPath ?? null,
              mandatoryIntegrations: b.mandatoryIntegrations ?? null,
              realityCheckNotes: b.realityCheckNotes ?? null,
            },
            create: {
              serviceArea: b.serviceArea ?? null,
              existingSolutionSummary: b.existingSolutionSummary ?? null,
              verifiedReferences: b.verifiedReferences ?? null,
              proposedSolutionScope: b.proposedSolutionScope ?? null,
              reusableProductLine: b.reusableProductLine ?? null,
              priorityTier: b.priorityTier ?? null,
              digitalMaturity: b.digitalMaturity ?? null,
              fundingSignal: b.fundingSignal ?? null,
              procurementPath: b.procurementPath ?? null,
              mandatoryIntegrations: b.mandatoryIntegrations ?? null,
              realityCheckNotes: b.realityCheckNotes ?? null,
            },
          },
        },
      },
      include: { ministry: true, intelligence: true },
    });

    res.json({ success: true, data: { agency }, error: null });
  },
);

// GET /api/v1/agencies/:id/360 — Full 360° Dossier
router.get("/:id/360", authenticate, async (req, res) => {
  const id = String(req.params.id);
  const agency = await prisma.agency.findFirst({
    where: { id, deletedAt: null },
    include: {
      ministry: true,
      intelligence: true,
      solutions: { include: { software: true } },
      contacts: { orderBy: [{ isPrimaryFocal: "desc" }, { fullName: "asc" }] },
      motherProjects: { orderBy: { totalCostLakh: "desc" } },
      opportunities: {
        include: { ownerEmployee: { select: { id: true, nameEn: true, jobTitleEn: true } } },
        orderBy: [{ rankOrder: "asc" }, { estimatedBudgetLakh: "desc" }],
      },
      activities: {
        include: { employee: { select: { id: true, nameEn: true } } },
        orderBy: { createdAt: "desc" },
        take: 15,
      },
    },
  });

  if (!agency) {
    res.status(404).json({ success: false, data: null, error: "Agency not found" });
    return;
  }

  res.json({ success: true, data: { agency }, error: null });
});

// POST /api/v1/agencies
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE"),
  async (req, res) => {
    const parsed = agencySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid agency payload",
      });
      return;
    }

    const agency = await prisma.agency.create({
      data: parsed.data,
      include: { ministry: true, intelligence: true },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        entityType: "Agency",
        entityId: agency.id,
        action: "CREATE",
        afterData: agency,
      },
    });

    res.status(201).json({ success: true, data: { agency }, error: null });
  },
);

// PATCH /api/v1/agencies/:id
router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE"),
  async (req, res) => {
    const id = String(req.params.id);
    const parsed = agencySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid update payload",
      });
      return;
    }

    const agency = await prisma.agency.update({
      where: { id },
      data: parsed.data,
      include: { ministry: true, intelligence: true },
    });

    res.json({ success: true, data: { agency }, error: null });
  },
);

// PUT /api/v1/agencies/:id/intelligence — Update 2026 Reality Check & Pitch Strategy
router.put(
  "/:id/intelligence",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST", "BD_EXECUTIVE"),
  async (req, res) => {
    const agencyId = String(req.params.id);
    const parsed = intelligenceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid intelligence payload",
      });
      return;
    }

    const intelligence = await prisma.agencyIntelligence.upsert({
      where: { agencyId },
      update: parsed.data,
      create: { agencyId, ...parsed.data },
    });

    res.json({ success: true, data: { intelligence }, error: null });
  },
);

// POST /api/v1/agencies/:id/convert-opportunity — 1-click Convert Intelligence to Opportunity
router.post(
  "/:id/convert-opportunity",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE"),
  async (req, res) => {
    const agencyId = String(req.params.id);
    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      include: { intelligence: true },
    });

    if (!agency) {
      res.status(404).json({ success: false, data: null, error: "Agency not found" });
      return;
    }

    const titleEn =
      String(req.body?.titleEn || "").trim() ||
      `${agency.shortCode || agency.nameEn} Modernization & Software Proposal`;

    const count = await prisma.opportunity.count();
    const opportunityCode = `OPP-2026-${String(count + 1).padStart(4, "0")}`;

    const opportunity = await prisma.opportunity.create({
      data: {
        opportunityCode,
        titleEn,
        agencyId: agency.id,
        ownerEmployeeId: req.user!.employeeId || null,
        stage: "QUALIFIED",
        opportunityType: "CUSTOM_ERP",
        priority:
          agency.intelligence?.priorityTier?.includes("Tier 1") ? "CRITICAL" : "HIGH",
        probabilityPct: 50,
        pitchAngle:
          agency.intelligence?.pitchDo ||
          agency.intelligence?.proposedSolutionScope?.split("\n")[0] ||
          null,
      },
    });

    res.status(201).json({ success: true, data: { opportunity }, error: null });
  },
);

export default router;
