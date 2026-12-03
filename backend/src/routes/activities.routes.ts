import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const activitySchema = z.object({
  agencyId: z.string().uuid().optional().nullable(),
  opportunityId: z.string().uuid().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
  employeeId: z.string().uuid().optional().nullable(),
  activityType: z
    .enum([
      "CALL",
      "MEETING",
      "DEMO",
      "PROPOSAL_SUBMISSION",
      "TENDER_PREBID",
      "EMAIL",
      "NOTE",
    ])
    .default("MEETING"),
  summary: z.string().min(3),
  outcome: z.string().optional().nullable(),
  nextFollowUpAt: z.string().optional().nullable(),
});

router.get("/", authenticate, async (req, res) => {
  const status = String(req.query.status || "ALL");
  const where: Prisma.ActivityWhereInput = {};
  if (status === "PENDING") where.isCompleted = false;
  if (status === "COMPLETED") where.isCompleted = true;

  const activities = await prisma.activity.findMany({
    where,
    include: {
      agency: { select: { id: true, nameEn: true, shortCode: true } },
      opportunity: { select: { id: true, opportunityCode: true, titleEn: true } },
      contact: { select: { id: true, fullName: true, designation: true } },
      employee: { select: { id: true, nameEn: true } },
    },
    orderBy: [{ isCompleted: "asc" }, { nextFollowUpAt: "asc" }, { createdAt: "desc" }],
  });

  res.json({ success: true, data: { activities }, error: null });
});

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE", "ANALYST"),
  async (req, res) => {
    const parsed = activitySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid activity payload",
      });
      return;
    }

    const activity = await prisma.activity.create({
      data: {
        ...parsed.data,
        employeeId: parsed.data.employeeId || req.user!.employeeId || null,
        nextFollowUpAt: parsed.data.nextFollowUpAt ? new Date(parsed.data.nextFollowUpAt) : null,
      },
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
        employee: { select: { id: true, nameEn: true } },
      },
    });

    res.status(201).json({ success: true, data: { activity }, error: null });
  },
);

router.patch("/:id/toggle", authenticate, async (req, res) => {
  const id = String(req.params.id);
  const existing = await prisma.activity.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ success: false, data: null, error: "Activity not found" });
    return;
  }

  const activity = await prisma.activity.update({
    where: { id },
    data: { isCompleted: !existing.isCompleted },
  });

  res.json({ success: true, data: { activity }, error: null });
});

router.get("/:id", authenticate, async (req, res) => {
  const id = String(req.params.id);
  const activity = await prisma.activity.findUnique({
    where: { id },
    include: {
      agency: { select: { id: true, nameEn: true, shortCode: true } },
      opportunity: { select: { id: true, opportunityCode: true, titleEn: true } },
      contact: { select: { id: true, fullName: true, designation: true } },
      employee: { select: { id: true, nameEn: true } },
    },
  });
  if (!activity) {
    res.status(404).json({ success: false, data: null, error: "Activity not found" });
    return;
  }
  res.json({ success: true, data: { activity }, error: null });
});

router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE", "ANALYST"),
  async (req, res) => {
    const id = String(req.params.id);
    const parsed = activitySchema.partial().extend({ isCompleted: z.boolean().optional() }).safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid activity payload",
      });
      return;
    }
    const existing = await prisma.activity.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, data: null, error: "Activity not found" });
      return;
    }
    const activity = await prisma.activity.update({
      where: { id },
      data: {
        ...parsed.data,
        nextFollowUpAt:
          parsed.data.nextFollowUpAt !== undefined
            ? parsed.data.nextFollowUpAt
              ? new Date(parsed.data.nextFollowUpAt)
              : null
            : undefined,
      },
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
        employee: { select: { id: true, nameEn: true } },
      },
    });
    res.json({ success: true, data: { activity }, error: null });
  },
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.activity.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, data: null, error: "Activity not found" });
      return;
    }
    await prisma.activity.delete({ where: { id } });
    res.json({ success: true, data: { deleted: true }, error: null });
  },
);

export default router;
