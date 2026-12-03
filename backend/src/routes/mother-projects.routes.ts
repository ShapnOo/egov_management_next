import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const motherProjectSchema = z.object({
  agencyId: z.string().uuid().optional().nullable(),
  adpProjectCode: z.string().max(40).optional().nullable(),
  titleBn: z.string().min(2),
  titleEn: z.string().optional().nullable(),
  revisionLabel: z.string().optional().nullable(),
  totalCostLakh: z.number().nonnegative().optional().nullable(),
  gobCostLakh: z.number().nonnegative().optional().nullable(),
  paCostLakh: z.number().nonnegative().optional().nullable(),
  softwareAllocationLakh: z.number().nonnegative().optional().nullable(),
  fiscalYear: z.string().optional().nullable(),
  status: z
    .enum(["PROPOSED_DPP", "APPROVED", "ONGOING", "REVISED", "COMPLETED"])
    .default("ONGOING"),
});

// GET /api/v1/mother-projects
router.get("/", authenticate, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const agencyId = String(req.query.agencyId || "").trim();
  const status = String(req.query.status || "").trim();

  const where: Prisma.MotherProjectWhereInput = {};

  if (q) {
    where.OR = [
      { adpProjectCode: { contains: q, mode: "insensitive" } },
      { titleBn: { contains: q, mode: "insensitive" } },
      { titleEn: { contains: q, mode: "insensitive" } },
    ];
  }
  if (agencyId && agencyId !== "ALL") where.agencyId = agencyId;
  if (status && status !== "ALL") {
    where.status = status as Prisma.MotherProjectWhereInput["status"];
  }

  const motherProjects = await prisma.motherProject.findMany({
    where,
    include: {
      agency: {
        select: {
          id: true,
          nameEn: true,
          nameBn: true,
          shortCode: true,
          ministry: { select: { id: true, nameEn: true, shortCode: true } },
        },
      },
      _count: { select: { opportunities: true } },
    },
    orderBy: [{ totalCostLakh: "desc" }],
  });

  res.json({
    success: true,
    data: { motherProjects },
    error: null,
  });
});

// GET /api/v1/mother-projects/:id
router.get("/:id", authenticate, async (req, res) => {
  const id = String(req.params.id);
  const motherProject = await prisma.motherProject.findUnique({
    where: { id },
    include: { agency: { select: { id: true, nameEn: true, shortCode: true } } },
  });
  if (!motherProject) {
    res.status(404).json({ success: false, data: null, error: "Mother project not found" });
    return;
  }
  res.json({ success: true, data: { motherProject }, error: null });
});

// POST /api/v1/mother-projects
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST", "BD_EXECUTIVE"),
  async (req, res) => {
    const parsed = motherProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid Mother Project payload",
      });
      return;
    }

    const motherProject = await prisma.motherProject.create({
      data: {
        ...parsed.data,
        adpProjectCode: parsed.data.adpProjectCode || null,
      },
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
      },
    });

    res.status(201).json({ success: true, data: { motherProject }, error: null });
  },
);

// PATCH /api/v1/mother-projects/:id
router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST", "BD_EXECUTIVE"),
  async (req, res) => {
    const id = String(req.params.id);
    const parsed = motherProjectSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid update payload",
      });
      return;
    }

    const motherProject = await prisma.motherProject.update({
      where: { id },
      data: parsed.data,
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
      },
    });

    res.json({ success: true, data: { motherProject }, error: null });
  },
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.motherProject.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, data: null, error: "Mother project not found" });
      return;
    }
    await prisma.motherProject.delete({ where: { id } });
    res.json({ success: true, data: { deleted: true }, error: null });
  },
);

export default router;
