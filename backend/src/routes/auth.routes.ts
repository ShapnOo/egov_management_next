import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, signToken } from "../middleware/auth.js";

const router = Router();

const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      data: null,
      error: parsed.error.issues[0]?.message || "Invalid credentials payload",
    });
    return;
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: {
      employee: {
        select: {
          id: true,
          employeeCode: true,
          departmentEn: true,
          jobTitleEn: true,
          unitCode: true,
        },
      },
    },
  });

  if (!user || !user.isActive) {
    res.status(401).json({ success: false, data: null, error: "Invalid email or password" });
    return;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    res.status(401).json({ success: false, data: null, error: "Invalid email or password" });
    return;
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    fullName: user.fullName,
    employeeId: user.employeeId,
  });

  res.cookie("egov_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        fullNameBn: user.fullNameBn,
        role: user.role,
        avatarUrl: user.avatarUrl,
        employee: user.employee,
      },
    },
    error: null,
  });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("egov_token", { path: "/" });
  res.json({ success: true, data: { loggedOut: true }, error: null });
});

router.get("/me", authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      fullNameBn: true,
      role: true,
      avatarUrl: true,
      employee: {
        select: {
          id: true,
          employeeCode: true,
          departmentEn: true,
          jobTitleEn: true,
          unitCode: true,
        },
      },
    },
  });

  if (!user) {
    res.status(404).json({ success: false, data: null, error: "User not found" });
    return;
  }

  res.json({ success: true, data: { user }, error: null });
});

export default router;
