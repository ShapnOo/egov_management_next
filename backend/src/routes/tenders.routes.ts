import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// GET /api/v1/tenders — Active e-GP & DPP tender opportunities
router.get("/", authenticate, async (_req, res) => {
  const tenders = await prisma.opportunity.findMany({
    where: {
      OR: [
        { opportunityType: "E_GP_TENDER" },
        { opportunityType: "DPP_SOFTWARE" },
        { stage: "TENDER_EGP" },
        { egpTenderId: { not: null } },
      ],
    },
    include: {
      agency: {
        select: {
          id: true,
          nameEn: true,
          shortCode: true,
          targetProcuringOffice: true,
          ministry: { select: { shortCode: true, nameEn: true } },
        },
      },
      motherProject: { select: { adpProjectCode: true, titleBn: true } },
      ownerEmployee: { select: { id: true, nameEn: true } },
    },
    orderBy: [{ submissionDeadline: "asc" }, { estimatedBudgetLakh: "desc" }],
  });

  res.json({ success: true, data: { tenders }, error: null });
});

// GET /api/v1/tenders/:id
router.get("/:id", authenticate, async (req, res) => {
  const id = String(req.params.id);
  const tender = await prisma.opportunity.findUnique({
    where: { id },
    include: {
      agency: {
        select: {
          id: true,
          nameEn: true,
          shortCode: true,
          targetProcuringOffice: true,
        },
      },
      motherProject: { select: { id: true, adpProjectCode: true, titleBn: true } },
      ownerEmployee: { select: { id: true, nameEn: true } },
    },
  });
  if (!tender) {
    res.status(404).json({ success: false, data: null, error: "Tender not found" });
    return;
  }
  res.json({ success: true, data: { tender }, error: null });
});

export default router;
