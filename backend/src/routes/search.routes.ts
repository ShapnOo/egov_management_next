import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (!q) {
    res.json({ success: true, data: { agencies: [], opportunities: [], projects: [], contacts: [] }, error: null });
    return;
  }

  const [agencies, opportunities, projects, contacts] = await Promise.all([
    prisma.agency.findMany({
      where: {
        deletedAt: null,
        OR: [
          { nameEn: { contains: q, mode: "insensitive" } },
          { nameBn: { contains: q, mode: "insensitive" } },
          { shortCode: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { id: true, nameEn: true, nameBn: true, shortCode: true },
      take: 5,
    }),
    prisma.opportunity.findMany({
      where: {
        OR: [
          { titleEn: { contains: q, mode: "insensitive" } },
          { opportunityCode: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { id: true, opportunityCode: true, titleEn: true, stage: true },
      take: 5,
    }),
    prisma.motherProject.findMany({
      where: {
        OR: [
          { adpProjectCode: { contains: q, mode: "insensitive" } },
          { titleBn: { contains: q, mode: "insensitive" } },
          { titleEn: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { id: true, adpProjectCode: true, titleBn: true },
      take: 5,
    }),
    prisma.agencyContact.findMany({
      where: {
        OR: [
          { fullName: { contains: q, mode: "insensitive" } },
          { designation: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { id: true, fullName: true, designation: true, mobile: true },
      take: 5,
    }),
  ]);

  res.json({
    success: true,
    data: { agencies, opportunities, projects, contacts },
    error: null,
  });
});

export default router;
