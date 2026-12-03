import { Router } from "express";
import XLSX from "xlsx";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = Router();

const importRequestSchema = z.object({
  fileName: z.string().min(1),
  base64: z.string().min(1),
  sheetName: z.string().optional(),
});

type DetectedType =
  | "MOTHER_PROJECTS"
  | "AGENCIES_INTELLIGENCE"
  | "CONTACTS"
  | "TEAM_EMPLOYEES"
  | "UNKNOWN";

function detectSheetType(headers: string[]): DetectedType {
  const joined = headers.map((h) => h.toLowerCase()).join(" | ");
  if (joined.includes("mother project") || joined.includes("estimated budget")) {
    return "MOTHER_PROJECTS";
  }
  if (
    joined.includes("agency / organization") ||
    joined.includes("2026 reality check") ||
    joined.includes("proposed solution")
  ) {
    return "AGENCIES_INTELLIGENCE";
  }
  if (joined.includes("implementing agency") && joined.includes("name & designation")) {
    return "CONTACTS";
  }
  if (joined.includes("joining date") && joined.includes("national id")) {
    return "TEAM_EMPLOYEES";
  }
  return "UNKNOWN";
}

function cleanPhone(raw: unknown): string | null {
  if (!raw) return null;
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("1")) return `0${digits}`;
  return String(raw).trim() || null;
}

function parseMotherProjectDesc(desc: string) {
  const totalMatch = desc.match(/Total project cost:\s*([\d,]+(?:\.\d+)?)/i);
  const gobMatch = desc.match(/GoB\s*([\d,]+(?:\.\d+)?)/i);
  const paMatch = desc.match(/PA\s*([\d,]+(?:\.\d+)?)/i);
  const swMatch = desc.match(/Software cost:\s*([\d,]+(?:\.\d+)?)/i);

  const toNum = (m: RegExpMatchArray | null) =>
    m ? Number(m[1].replaceAll(",", "")) : null;

  return {
    totalCostLakh: toNum(totalMatch),
    gobCostLakh: toNum(gobMatch),
    paCostLakh: toNum(paMatch),
    softwareAllocationLakh: toNum(swMatch),
  };
}

// POST /api/v1/imports/preview
router.post(
  "/preview",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST"),
  async (req, res) => {
    const parsed = importRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, data: null, error: "Invalid file payload" });
      return;
    }

    const buf = Buffer.from(parsed.data.base64, "base64");
    const wb = XLSX.read(buf, { type: "buffer" });
    const targetSheet = parsed.data.sheetName && wb.SheetNames.includes(parsed.data.sheetName)
      ? parsed.data.sheetName
      : wb.SheetNames[0];

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[targetSheet], {
      defval: null,
    });
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    const detectedType = detectSheetType(headers);

    const warnings: { row: number; message: string }[] = [];
    const previewRows = rows.slice(0, 15).map((r, idx) => {
      if (detectedType === "MOTHER_PROJECTS") {
        const mpText = String(r["Mother Project "] || r["Mother Project"] || "");
        const codeMatch = mpText.match(/Project code:\s*(\d+)/i);
        const desc = String(r["Project Description"] || "");
        const parsedNums = parseMotherProjectDesc(desc);
        if (!r["Implementing Agency"] && mpText) {
          warnings.push({ row: idx + 2, message: "Missing Implementing Agency in row" });
        }
        return {
          row: idx + 2,
          adpCode: codeMatch ? codeMatch[1] : null,
          title: mpText.split("\n")[0].trim(),
          agency: r["Implementing Agency"] || null,
          ...parsedNums,
        };
      }
      if (detectedType === "TEAM_EMPLOYEES") {
        const phone = cleanPhone(r["Office Mobile"]);
        if (String(r["Shift Start Date"] || "").startsWith("0000-")) {
          warnings.push({ row: idx + 2, message: "Invalid Excel date 0000-01-01 auto-cleared" });
        }
        return {
          row: idx + 2,
          employeeCode: String(r["ID"] || ""),
          nameEn: String(r["Name"] || ""),
          departmentEn: String(r["Department"] || ""),
          jobTitleEn: String(r["Job Title"] || ""),
          officeMobile: phone,
          email: r["Email"] || null,
        };
      }
      return { row: idx + 2, ...r };
    });

    res.json({
      success: true,
      data: {
        fileName: parsed.data.fileName,
        sheetNames: wb.SheetNames,
        activeSheet: targetSheet,
        detectedType,
        totalRows: rows.length,
        headers,
        warnings,
        previewRows,
      },
      error: null,
    });
  },
);

// POST /api/v1/imports/commit
router.post(
  "/commit",
  authenticate,
  authorize("SUPER_ADMIN", "EGOV_MANAGER", "ANALYST"),
  async (req, res) => {
    const parsed = importRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, data: null, error: "Invalid file payload" });
      return;
    }

    const buf = Buffer.from(parsed.data.base64, "base64");
    const wb = XLSX.read(buf, { type: "buffer" });
    const targetSheet = parsed.data.sheetName && wb.SheetNames.includes(parsed.data.sheetName)
      ? parsed.data.sheetName
      : wb.SheetNames[0];

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[targetSheet], {
      defval: null,
    });
    const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
    const detectedType = detectSheetType(headers);

    let importedCount = 0;

    if (detectedType === "TEAM_EMPLOYEES") {
      for (const r of rows) {
        const code = String(r["ID"] || "").trim();
        const nameEn = String(r["Name"] || "").trim();
        if (!code || !nameEn) continue;
        await prisma.internalEmployee.upsert({
          where: { employeeCode: code },
          update: {
            nameEn,
            nameBn: r["Name (BNG)"] ? String(r["Name (BNG)"]).trim() : null,
            employeeType: r["Type"] ? String(r["Type"]).trim() : null,
            departmentEn: r["Department"] ? String(r["Department"]).trim() : null,
            sectionEn: r["Section"] ? String(r["Section"]).trim() : null,
            jobTitleEn: r["Job Title"] ? String(r["Job Title"]).trim() : null,
            officeMobile: cleanPhone(r["Office Mobile"]),
            email: r["Email"] ? String(r["Email"]).trim() : null,
            employmentStatus: r["Employment Status"]
              ? String(r["Employment Status"]).trim()
              : null,
          },
          create: {
            employeeCode: code,
            nameEn,
            nameBn: r["Name (BNG)"] ? String(r["Name (BNG)"]).trim() : null,
            employeeType: r["Type"] ? String(r["Type"]).trim() : null,
            departmentEn: r["Department"] ? String(r["Department"]).trim() : null,
            sectionEn: r["Section"] ? String(r["Section"]).trim() : null,
            jobTitleEn: r["Job Title"] ? String(r["Job Title"]).trim() : null,
            officeMobile: cleanPhone(r["Office Mobile"]),
            email: r["Email"] ? String(r["Email"]).trim() : null,
            employmentStatus: r["Employment Status"]
              ? String(r["Employment Status"]).trim()
              : null,
          },
        });
        importedCount++;
      }
    } else if (detectedType === "MOTHER_PROJECTS") {
      for (const r of rows) {
        const mpText = String(r["Mother Project "] || r["Mother Project"] || "").trim();
        if (!mpText) continue;
        const codeMatch = mpText.match(/Project code:\s*(\d+)/i);
        const adpCode = codeMatch ? codeMatch[1] : null;
        const titleBn = mpText.split("\n")[0].trim();
        const nums = parseMotherProjectDesc(String(r["Project Description"] || ""));

        if (adpCode) {
          await prisma.motherProject.upsert({
            where: { adpProjectCode: adpCode },
            update: {
              titleBn,
              ...nums,
            },
            create: {
              adpProjectCode: adpCode,
              titleBn,
              ...nums,
            },
          });
          importedCount++;
        }
      }
    }

    await prisma.auditLog.create({
      data: {
        userId: req.user!.userId,
        entityType: "ExcelImport",
        entityId: targetSheet,
        action: "IMPORT",
        afterData: { fileName: parsed.data.fileName, detectedType, importedCount },
      },
    });

    res.json({
      success: true,
      data: { detectedType, activeSheet: targetSheet, importedCount },
      error: null,
    });
  },
);

export default router;
