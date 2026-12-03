import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
  fullNameBn: z.string().optional().nullable(),
  role: z.enum(["SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE", "ANALYST", "EXECUTIVE_VIEWER"]),
  employeeId: z.string().uuid().optional().nullable(),
});

// GET /api/v1/admin/users
router.get(
  "/users",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (_req, res) => {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        fullName: true,
        fullNameBn: true,
        role: true,
        isActive: true,
        createdAt: true,
        employee: { select: { id: true, employeeCode: true, departmentEn: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ success: true, data: { users }, error: null });
  },
);

// POST /api/v1/admin/users
router.post("/users", authenticate, authorize("SUPER_ADMIN"), async (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      error: parsed.error.issues[0]?.message || "Invalid user payload",
    });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: parsed.data.email.toLowerCase().trim(),
      passwordHash,
      fullName: parsed.data.fullName,
      fullNameBn: parsed.data.fullNameBn || null,
      role: parsed.data.role,
      employeeId: parsed.data.employeeId || null,
    },
    select: { id: true, email: true, fullName: true, role: true, isActive: true },
  });

  await prisma.auditLog.create({
    data: {
      userId: req.user!.userId,
      entityType: "User",
      entityId: user.id,
      action: "CREATE",
      afterData: { email: user.email, role: user.role },
    },
  });

  res.status(201).json({ success: true, data: { user }, error: null });
});

// PATCH /api/v1/admin/users/:id/toggle
router.patch("/users/:id/toggle", authenticate, authorize("SUPER_ADMIN"), async (req, res) => {
  const id = String(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ success: false, data: null, error: "User not found" });
    return;
  }

  const user = await prisma.user.update({
    where: { id },
    data: { isActive: !existing.isActive },
    select: { id: true, isActive: true },
  });

  res.json({ success: true, data: { user }, error: null });
});

const updateUserSchema = z.object({
  fullName: z.string().min(2).optional(),
  role: z.enum(["SUPER_ADMIN", "EGOV_MANAGER", "BD_EXECUTIVE", "ANALYST", "EXECUTIVE_VIEWER"]).optional(),
  password: z.string().min(6).optional().or(z.literal("")),
});

// PATCH /api/v1/admin/users/:id (edit role, name, or reset password)
router.patch("/users/:id", authenticate, authorize("SUPER_ADMIN"), async (req, res) => {
  const id = String(req.params.id);
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      error: parsed.error.issues[0]?.message || "Invalid user update",
    });
    return;
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ success: false, data: null, error: "User not found" });
    return;
  }

  const updateData: { fullName?: string; role?: "SUPER_ADMIN" | "EGOV_MANAGER" | "BD_EXECUTIVE" | "ANALYST" | "EXECUTIVE_VIEWER"; passwordHash?: string } = {};
  if (parsed.data.fullName) updateData.fullName = parsed.data.fullName;
  if (parsed.data.role) updateData.role = parsed.data.role;
  if (parsed.data.password && parsed.data.password.length >= 6) {
    updateData.passwordHash = await bcrypt.hash(parsed.data.password, 10);
  }

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: { id: true, email: true, fullName: true, role: true, isActive: true },
  });

  await prisma.auditLog.create({
    data: {
      userId: req.user!.userId,
      entityType: "User",
      entityId: user.id,
      action: parsed.data.password ? "PASSWORD_RESET" : "UPDATE",
      afterData: { role: user.role, fullName: user.fullName },
    },
  });

  res.json({ success: true, data: { user }, error: null });
});

// GET /api/v1/admin/audit-logs
router.get(
  "/audit-logs",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER"),
  async (_req, res) => {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 60,
    });
    res.json({ success: true, data: { logs }, error: null });
  },
);

export default router;
