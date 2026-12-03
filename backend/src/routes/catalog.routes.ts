import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const createRefSchema = z.object({
  refCode: z.string().min(2),
  agencyOrPlatform: z.string().min(2),
  solutionVerified: z.string().min(2),
  directUrl: z.string().optional().nullable(),
  verificationType: z.string().optional().nullable(),
  bdNotes: z.string().optional().nullable(),
});

const createPitchLineSchema = z.object({
  name: z.string().min(2),
  targetAgencies: z.string().optional().nullable(),
  coreModules: z.string().optional().nullable(),
  govtComplianceHooks: z.string().optional().nullable(),
  pitchStrategy: z.string().optional().nullable(),
});

// GET /api/v1/catalog — Software Catalog + Reference Directory + Product Pitch Lines
router.get("/", authenticate, async (req, res) => {
  const q = String(req.query.q || "").trim();

  const [softwareCatalog, referenceSources, productPitchLines] = await Promise.all([
    prisma.softwareCatalog.findMany({
      include: {
        _count: { select: { agencyLinks: true } },
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    }),
    prisma.referenceSource.findMany({
      where: q
        ? {
            OR: [
              { refCode: { contains: q, mode: "insensitive" } },
              { agencyOrPlatform: { contains: q, mode: "insensitive" } },
              { solutionVerified: { contains: q, mode: "insensitive" } },
              { bdNotes: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { refCode: "asc" },
    }),
    prisma.productPitchLine.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  res.json({
    success: true,
    data: { softwareCatalog, referenceSources, productPitchLines },
    error: null,
  });
});

// POST /api/v1/catalog/references
router.post(
  "/references",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST"),
  async (req, res) => {
    const parsed = createRefSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid reference payload",
      });
      return;
    }

    const reference = await prisma.referenceSource.create({
      data: parsed.data,
    });

    res.status(201).json({ success: true, data: { reference }, error: null });
  },
);

// POST /api/v1/catalog/pitch-lines
router.post(
  "/pitch-lines",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST"),
  async (req, res) => {
    const parsed = createPitchLineSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid product pitch line payload",
      });
      return;
    }

    const pitchLine = await prisma.productPitchLine.create({
      data: parsed.data,
    });

    res.status(201).json({ success: true, data: { pitchLine }, error: null });
  },
);

export default router;
