import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const createMinistrySchema = z.object({
  nameEn: z.string().min(2),
  nameBn: z.string().optional().nullable(),
  shortCode: z.string().max(30).optional().nullable(),
  divisionNameEn: z.string().optional().nullable(),
  fyBudgetCrore: z.number().nonnegative().optional().nullable(),
  portalUrl: z.string().url().optional().or(z.literal("")).nullable(),
});

router.get("/", authenticate, async (_req, res) => {
  const ministries = await prisma.ministry.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { agencies: { where: { deletedAt: null } } },
      },
    },
    orderBy: { nameEn: "asc" },
  });

  res.json({ success: true, data: { ministries }, error: null });
});

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (req, res) => {
    const parsed = createMinistrySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid ministry payload",
      });
      return;
    }

    const ministry = await prisma.ministry.create({
      data: {
        ...parsed.data,
        portalUrl: parsed.data.portalUrl || null,
      },
    });

    res.status(201).json({ success: true, data: { ministry }, error: null });
  },
);

export default router;
