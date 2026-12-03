import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const employeeSchema = z.object({
  employeeCode: z.string().min(2),
  nameEn: z.string().min(2),
  nameBn: z.string().optional().nullable(),
  employeeType: z.string().optional().nullable(),
  departmentEn: z.string().optional().nullable(),
  sectionEn: z.string().optional().nullable(),
  jobTitleEn: z.string().optional().nullable(),
  officeMobile: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal("")).nullable(),
});

router.get("/", authenticate, async (req, res) => {
  const q = String(req.query.q || "").trim();
  const department = String(req.query.department || "").trim();

  const where: Prisma.InternalEmployeeWhereInput = {};
  if (q) {
    where.OR = [
      { nameEn: { contains: q, mode: "insensitive" } },
      { nameBn: { contains: q, mode: "insensitive" } },
      { employeeCode: { contains: q, mode: "insensitive" } },
      { jobTitleEn: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }
  if (department && department !== "ALL") {
    where.departmentEn = department;
  }

  const employees = await prisma.internalEmployee.findMany({
    where,
    include: {
      _count: {
        select: {
          ownedOpps: true,
          activities: true,
        },
      },
      ownedOpps: {
        select: { id: true, estimatedBudgetLakh: true, stage: true },
      },
    },
    orderBy: [{ departmentEn: "asc" }, { nameEn: "asc" }],
  });

  res.json({ success: true, data: { employees }, error: null });
});

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (req, res) => {
    const parsed = employeeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        success: false,
        data: null,
        error: parsed.error.issues[0]?.message || "Invalid employee payload",
      });
      return;
    }

    const employee = await prisma.internalEmployee.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || null,
      },
    });

    res.status(201).json({ success: true, data: { employee }, error: null });
  },
);

export default router;
