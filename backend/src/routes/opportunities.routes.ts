import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const stageEnum = z.enum([
  "IDENTIFIED",
  "QUALIFIED",
  "CONTACTED",
  "DEMO_PRESENTED",
  "PROPOSAL_SENT",
  "TENDER_EGP",
  "NEGOTIATION",
  "AWARDED",
  "ON_HOLD",
  "DROPPED",
]);

const opportunitySchema = z.object({
  titleEn: z.string().min(2),
  titleBn: z.string().optional().nullable(),
  agencyId: z.string().uuid(),
  motherProjectId: z.string().uuid().optional().nullable(),
  ownerEmployeeId: z.string().uuid().optional().nullable(),
  stage: stageEnum.default("IDENTIFIED"),
  opportunityType: z
    .enum([
      "DPP_SOFTWARE",
      "E_GP_TENDER",
      "MYGOV_DIGITIZATION",
      "CUSTOM_ERP",
      "AI_ARCHIVE_MONITORING",
      "OTHER",
    ])
    .default("CUSTOM_ERP"),
  estimatedBudgetLakh: z.number().nonnegative().optional().nullable(),
  probabilityPct: z.number().int().min(0).max(100).default(30),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  egpTenderId: z.string().optional().nullable(),
  submissionDeadline: z.string().optional().nullable(),
  pitchAngle: z.string().optional().nullable(),
  whyNowTrigger: z.string().optional().nullable(),
  recommendedFirstStep: z.string().optional().nullable(),
});

// GET /api/v1/opportunities
router.get("/", authenticate, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const stage = String(req.query.stage || "").trim();
  const priority = String(req.query.priority || "").trim();
  const agencyId = String(req.query.agencyId || "").trim();

  const where: Prisma.OpportunityWhereInput = {};

  if (q) {
    where.OR = [
      { titleEn: { contains: q, mode: "insensitive" } },
      { titleBn: { contains: q, mode: "insensitive" } },
      { opportunityCode: { contains: q, mode: "insensitive" } },
      { egpTenderId: { contains: q, mode: "insensitive" } },
      { agency: { nameEn: { contains: q, mode: "insensitive" } } },
      { agency: { shortCode: { contains: q, mode: "insensitive" } } },
    ];
  }

  if (stage && stage !== "ALL") where.stage = stage as Prisma.OpportunityWhereInput["stage"];
  if (priority && priority !== "ALL") {
    where.priority = priority as Prisma.OpportunityWhereInput["priority"];
  }
  if (agencyId && agencyId !== "ALL") where.agencyId = agencyId;

  const [opportunities, teamMembers] = await Promise.all([
    prisma.opportunity.findMany({
      where,
      include: {
        agency: {
          select: {
            id: true,
            nameEn: true,
            nameBn: true,
            shortCode: true,
            ministry: { select: { nameEn: true, shortCode: true } },
            intelligence: { select: { pitchStance: true, pitchDont: true } },
          },
        },
        motherProject: {
          select: { id: true, adpProjectCode: true, titleBn: true },
        },
        ownerEmployee: {
          select: { id: true, nameEn: true, jobTitleEn: true },
        },
      },
      orderBy: [{ rankOrder: "asc" }, { estimatedBudgetLakh: "desc" }, { createdAt: "desc" }],
    }),
    prisma.internalEmployee.findMany({
      where: { workingStatus: "Working" },
      select: { id: true, nameEn: true, departmentEn: true, jobTitleEn: true },
      orderBy: { nameEn: "asc" },
    }),
  ]);

  res.json({
    success: true,
    data: { opportunities, teamMembers },
    error: null,
  });
});

// POST /api/v1/opportunities
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE"),
  async (req, res) => {
    const parsed = opportunitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid opportunity payload",
      });
      return;
    }

    const count = await prisma.opportunity.count();
    const opportunityCode = `OPP-2026-${String(count + 1).padStart(4, "0")}`;

    const opportunity = await prisma.opportunity.create({
      data: {
        ...parsed.data,
        opportunityCode,
        submissionDeadline: parsed.data.submissionDeadline
          ? new Date(parsed.data.submissionDeadline)
          : null,
      },
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
        ownerEmployee: { select: { id: true, nameEn: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        entityType: "Opportunity",
        entityId: opportunity.id,
        action: "CREATE",
        afterData: opportunity,
      },
    });

    res.status(201).json({ success: true, data: { opportunity }, error: null });
  },
);

// PATCH /api/v1/opportunities/:id (inline edit: stage, priority, budget, owner, etc.)
router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE"),
  async (req, res) => {
    const id = String(req.params.id);
    const parsed = opportunitySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid update payload",
      });
      return;
    }

    const existing = await prisma.opportunity.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, data: null, error: "Opportunity not found" });
      return;
    }

    const opportunity = await prisma.opportunity.update({
      where: { id },
      data: {
        ...parsed.data,
        submissionDeadline:
          parsed.data.submissionDeadline !== undefined
            ? parsed.data.submissionDeadline
              ? new Date(parsed.data.submissionDeadline)
              : null
            : undefined,
      },
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
        ownerEmployee: { select: { id: true, nameEn: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        entityType: "Opportunity",
        entityId: opportunity.id,
        action: parsed.data.stage && parsed.data.stage !== existing.stage ? "STAGE_CHANGE" : "UPDATE",
        beforeData: { stage: existing.stage, priority: existing.priority },
        afterData: { stage: opportunity.stage, priority: opportunity.priority },
      },
    });

    res.json({ success: true, data: { opportunity }, error: null });
  },
);

// GET /api/v1/opportunities/:id
router.get("/:id", authenticate, async (req, res) => {
  const id = String(req.params.id);
  const opportunity = await prisma.opportunity.findUnique({
    where: { id },
    include: {
      agency: { select: { id: true, nameEn: true, shortCode: true } },
      motherProject: { select: { id: true, adpProjectCode: true, titleBn: true } },
      ownerEmployee: { select: { id: true, nameEn: true } },
    },
  });
  if (!opportunity) {
    res.status(404).json({ success: false, data: null, error: "Opportunity not found" });
    return;
  }
  res.json({ success: true, data: { opportunity }, error: null });
});

// DELETE /api/v1/opportunities/:id
router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.opportunity.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, data: null, error: "Opportunity not found" });
      return;
    }
    await prisma.opportunity.delete({ where: { id } });
    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        entityType: "Opportunity",
        entityId: id,
        action: "DELETE",
        beforeData: { opportunityCode: existing.opportunityCode, titleEn: existing.titleEn },
      },
    });
    res.json({ success: true, data: { deleted: true }, error: null });
  },
);

export default router;
