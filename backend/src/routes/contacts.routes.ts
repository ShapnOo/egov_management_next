import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const contactSchema = z.object({
  agencyId: z.string().uuid(),
  fullName: z.string().optional().nullable(),
  designation: z.string().optional().nullable(),
  additionalCharges: z.string().optional().nullable(),
  subUnitOrRoom: z.string().optional().nullable(),
  officeAddress: z.string().optional().nullable(),
  mobile: z.string().optional().nullable(),
  landline: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal("")).nullable(),
  profileUrl: z.string().optional().nullable(),
  isPrimaryFocal: z.boolean().default(false),
});

router.get("/", authenticate, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const agencyId = String(req.query.agencyId || "").trim();

  const where: Prisma.AgencyContactWhereInput = {};
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { designation: { contains: q, mode: "insensitive" } },
      { mobile: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { agency: { nameEn: { contains: q, mode: "insensitive" } } },
      { agency: { shortCode: { contains: q, mode: "insensitive" } } },
    ];
  }
  if (agencyId && agencyId !== "ALL") where.agencyId = agencyId;

  const contacts = await prisma.agencyContact.findMany({
    where,
    include: {
      agency: {
        select: {
          id: true,
          nameEn: true,
          shortCode: true,
          ministry: { select: { nameEn: true, shortCode: true } },
        },
      },
    },
    orderBy: [{ isPrimaryFocal: "desc" }, { fullName: "asc" }],
  });

  res.json({ success: true, data: { contacts }, error: null });
});

router.get("/:id", authenticate, async (req, res) => {
  const id = String(req.params.id);
  const contact = await prisma.agencyContact.findUnique({
    where: { id },
    include: { agency: { select: { id: true, nameEn: true, shortCode: true } } },
  });
  if (!contact) {
    res.status(404).json({ success: false, data: null, error: "Contact not found" });
    return;
  }
  res.json({ success: true, data: { contact }, error: null });
});

router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE"),
  async (req, res) => {
    const id = String(req.params.id);
    const parsed = contactSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid contact update",
      });
      return;
    }

    const contact = await prisma.agencyContact.update({
      where: { id },
      data: {
        ...parsed.data,
        email: parsed.data.email === "" ? null : parsed.data.email,
      },
    });
    res.json({ success: true, data: { contact }, error: null });
  },
);

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE"),
  async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid contact payload",
      });
      return;
    }

    const contact = await prisma.agencyContact.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || null,
      },
      include: {
        agency: { select: { id: true, nameEn: true, shortCode: true } },
      },
    });

    res.status(201).json({ success: true, data: { contact }, error: null });
  },
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.agencyContact.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ success: false, data: null, error: "Contact not found" });
      return;
    }
    await prisma.agencyContact.delete({ where: { id } });
    res.json({ success: true, data: { deleted: true }, error: null });
  },
);

export default router;
