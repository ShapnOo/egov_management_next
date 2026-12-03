import "dotenv/config";
import path from "node:path";
import XLSX from "xlsx";
import { PrismaClient, type PitchStance, type RiskLevel } from "@prisma/client";

const prisma = new PrismaClient();

const REFERANCE_DIR = "/Volumes/Office Files/1. Projects/e-Gov_management_system/Referance";
const MOIB_XLSX = path.join(REFERANCE_DIR, "MoIB_Agency_Software_Scope_Analysis_Final-v2.xlsx");
const TRACKER_XLSX = path.join(REFERANCE_DIR, "Project_Opportunities_Tracker (1).xlsx");

function cleanStr(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  const s = String(val).replace(/\r\n/g, "\n").trim();
  return s.length > 0 ? s : null;
}

function splitNameAndShortCode(raw: string): { nameEn: string; shortCode: string | null } {
  const match = raw.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (match) {
    return { nameEn: match[1].trim(), shortCode: match[2].trim() };
  }
  if (raw === "Bangladesh Betar") return { nameEn: raw, shortCode: "Betar" };
  return { nameEn: raw.trim(), shortCode: null };
}

function inferPitchStance(priorityTier: string | null, realityCheck: string | null): {
  pitchStance: PitchStance;
  riskLevel: RiskLevel;
} {
  const tier = (priorityTier || "").toLowerCase();
  const rc = (realityCheck || "").toLowerCase();

  if (rc.includes("do not pitch")) return { pitchStance: "DO_NOT_PITCH", riskLevel: "CRITICAL" };
  if (rc.includes("cash crunch") || rc.includes("revenue-generating"))
    return { pitchStance: "REVENUE_ONLY", riskLevel: "HIGH" };
  if (tier.includes("tier 3") || rc.includes("watchlist"))
    return { pitchStance: "WATCHLIST", riskLevel: "HIGH" };
  if (tier.includes("tier 1")) return { pitchStance: "HIGH_OPPORTUNITY", riskLevel: "LOW" };
  if (rc.includes("quick-win") || rc.includes("quick win") || rc.includes("google forms") || rc.includes("static downloadable pdf"))
    return { pitchStance: "QUICK_WIN", riskLevel: "LOW" };
  if (rc.includes("policy tailwind")) return { pitchStance: "POLICY_TAILWIND", riskLevel: "LOW" };
  if (tier.includes("tier 2")) return { pitchStance: "QUICK_WIN", riskLevel: "LOW" };
  return { pitchStance: "NEUTRAL", riskLevel: "LOW" };
}

function parseMygovCount(label: string | null): number {
  if (!label) return 0;
  const m = label.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

async function main() {
  console.log("Reading Referance Excel workbooks...");
  const moibWb = XLSX.readFile(MOIB_XLSX);
  const trackerWb = XLSX.readFile(TRACKER_XLSX);

  const moibMinistry = await prisma.ministry.upsert({
    where: { nameEn: "Ministry of Information and Broadcasting" },
    update: { shortCode: "MOIB", fyBudgetCrore: 1110.0 },
    create: {
      nameEn: "Ministry of Information and Broadcasting",
      nameBn: "তথ্য ও সম্প্রচার মন্ত্রণালয়",
      shortCode: "MOIB",
      fyBudgetCrore: 1110.0,
      portalUrl: "https://moi.gov.bd",
    },
  });

  // 1. Import MOI_Master_Analysis from MoIB_Agency_Software_Scope_Analysis_Final-v2.xlsx
  const masterRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    moibWb.Sheets["MOI_Master_Analysis"],
    { defval: null },
  );

  const agencyByName = new Map<string, string>();

  for (const row of masterRows) {
    const rawName = cleanStr(row["Agency / Organization"]);
    if (!rawName) continue;

    const { nameEn, shortCode } = splitNameAndShortCode(rawName);
    const statusLabel = cleanStr(row["Status"]) || "Active Agency";
    const urls = cleanStr(row["Official Portal & Key URLs"]);
    const firstUrl = urls ? urls.split("\n")[0].trim() : null;
    const mygovLabel = cleanStr(row["myGov Integration"]);
    const mygovCount = parseMygovCount(mygovLabel);

    const agency = await prisma.agency.upsert({
      where: { nameEn_ministryId: { nameEn, ministryId: moibMinistry.id } },
      update: {
        shortCode: shortCode || undefined,
        statusLabel,
        portalUrl: firstUrl || undefined,
        allPortalUrls: urls,
        mygovIntegrationLabel: mygovLabel,
        mygovServiceCount: mygovCount,
        targetProcuringOffice: cleanStr(row["Target IT / Procuring Office"]) || undefined,
      },
      create: {
        ministryId: moibMinistry.id,
        nameEn,
        shortCode,
        statusLabel,
        portalUrl: firstUrl,
        allPortalUrls: urls,
        mygovIntegrationLabel: mygovLabel,
        mygovServiceCount: mygovCount,
        targetProcuringOffice: cleanStr(row["Target IT / Procuring Office"]),
      },
    });

    agencyByName.set(nameEn.toLowerCase(), agency.id);
    if (shortCode) agencyByName.set(shortCode.toLowerCase(), agency.id);
    agencyByName.set(rawName.toLowerCase(), agency.id);

    const priorityTier = cleanStr(row["Priority Tier"]);
    const realityCheckMaster = cleanStr(row["2026 Reality Check & Risks"]);
    const { pitchStance, riskLevel } = inferPitchStance(priorityTier, realityCheckMaster);

    await prisma.agencyIntelligence.upsert({
      where: { agencyId: agency.id },
      update: {
        serviceArea: cleanStr(row["Service Area (Core Operations)"]),
        existingSolutionSummary: cleanStr(row["Existing Solution (Deep Web Audit — Nothing Missed)"]),
        verifiedReferences: cleanStr(row["Existing Solution References & Verified Sources"]),
        proposedSolutionScope: cleanStr(row["Proposed Solution / Software Scope"]),
        reusableProductLine: cleanStr(row["Reusable Product Line"]),
        priorityTier,
        digitalMaturity: cleanStr(row["Digital Maturity"]),
        fundingSignal: cleanStr(row["Funding Signal & Budget Context"]),
        procurementPath: cleanStr(row["Procurement Path"]),
        mandatoryIntegrations: cleanStr(row["Mandatory Govt. Integrations"]),
        realityCheckNotes: realityCheckMaster,
        pitchStance,
        riskLevel,
      },
      create: {
        agencyId: agency.id,
        serviceArea: cleanStr(row["Service Area (Core Operations)"]),
        existingSolutionSummary: cleanStr(row["Existing Solution (Deep Web Audit — Nothing Missed)"]),
        verifiedReferences: cleanStr(row["Existing Solution References & Verified Sources"]),
        proposedSolutionScope: cleanStr(row["Proposed Solution / Software Scope"]),
        reusableProductLine: cleanStr(row["Reusable Product Line"]),
        priorityTier,
        digitalMaturity: cleanStr(row["Digital Maturity"]),
        fundingSignal: cleanStr(row["Funding Signal & Budget Context"]),
        procurementPath: cleanStr(row["Procurement Path"]),
        mandatoryIntegrations: cleanStr(row["Mandatory Govt. Integrations"]),
        realityCheckNotes: realityCheckMaster,
        pitchStance,
        riskLevel,
      },
    });
  }
  console.log(`Synced ${masterRows.length} rows from MOI_Master_Analysis.`);

  // 2. Merge MOI sheet from Project_Opportunities_Tracker (1).xlsx (Existing Software & 2026 Reality Check)
  const moiRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(trackerWb.Sheets["MOI"], {
    defval: null,
  });

  for (const row of moiRows) {
    const rawAgency = cleanStr(row["Agency "]) || cleanStr(row["Agency"]);
    if (!rawAgency) continue;
    const { nameEn, shortCode } = splitNameAndShortCode(rawAgency);

    const agencyId =
      agencyByName.get(rawAgency.toLowerCase()) ||
      agencyByName.get(nameEn.toLowerCase()) ||
      (shortCode ? agencyByName.get(shortCode.toLowerCase()) : undefined);

    if (!agencyId) continue;

    const targetOffice = cleanStr(row["Target IT / Procuring Office"]);
    if (targetOffice) {
      await prisma.agency.update({
        where: { id: agencyId },
        data: { targetProcuringOffice: targetOffice },
      });
    }

    const realityCheck = cleanStr(row["2026 Reality Check & Risks"]);
    const existingSw = cleanStr(row["Existing Software "]) || cleanStr(row["Existing Software"]);
    const refCol = cleanStr(row["Referance "]) || cleanStr(row["Referance"]);

    const existingIntel = await prisma.agencyIntelligence.findUnique({ where: { agencyId } });
    const { pitchStance, riskLevel } = inferPitchStance(
      existingIntel?.priorityTier || null,
      realityCheck,
    );

    await prisma.agencyIntelligence.upsert({
      where: { agencyId },
      update: {
        existingSoftwareBreakdown: existingSw,
        realityCheckNotes: realityCheck,
        verifiedReferences: existingIntel?.verifiedReferences || refCol,
        pitchStance,
        riskLevel,
      },
      create: {
        agencyId,
        serviceArea: cleanStr(row["Service Area "]) || cleanStr(row["Service Area"]),
        existingSolutionSummary: cleanStr(row["Existing Solution "]) || cleanStr(row["Existing Solution"]),
        existingSoftwareBreakdown: existingSw,
        verifiedReferences: refCol,
        realityCheckNotes: realityCheck,
        pitchStance,
        riskLevel,
      },
    });
  }
  console.log(`Merged ${moiRows.length} rows from MOI tracker sheet.`);

  // 3. Import Reference_Source_Directory
  const refRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    moibWb.Sheets["Reference_Source_Directory"],
    { defval: null },
  );
  for (const row of refRows) {
    const refCode = cleanStr(row["Ref ID"]);
    const agencyOrPlatform = cleanStr(row["Agency / Platform"]);
    const solutionVerified = cleanStr(row["Solution / System Verified"]);
    if (!refCode || !agencyOrPlatform || !solutionVerified) continue;

    await prisma.referenceSource.upsert({
      where: { refCode },
      update: {
        agencyOrPlatform,
        solutionVerified,
        directUrl: cleanStr(row["Direct URL / Source Location"]),
        verificationType: cleanStr(row["Verification Type"]),
        bdNotes: cleanStr(row["Notes for BD / Pre-Sales Verification"]),
      },
      create: {
        refCode,
        agencyOrPlatform,
        solutionVerified,
        directUrl: cleanStr(row["Direct URL / Source Location"]),
        verificationType: cleanStr(row["Verification Type"]),
        bdNotes: cleanStr(row["Notes for BD / Pre-Sales Verification"]),
      },
    });
  }
  console.log(`Synced ${refRows.length} ReferenceSource entries.`);

  // 4. Import Product_Pitch_Matrix
  const productRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    moibWb.Sheets["Product_Pitch_Matrix"],
    { defval: null },
  );
  for (const row of productRows) {
    const name = cleanStr(row["Product Line"]);
    if (!name) continue;
    await prisma.productPitchLine.upsert({
      where: { name },
      update: {
        targetAgencies: cleanStr(row["Target MoIB Agencies"]),
        coreModules: cleanStr(row["Core Reusable Modules"]),
        govtComplianceHooks: cleanStr(row["Mandatory Compliance & Govt. Hooks"]),
        pitchStrategy: cleanStr(row["Pitch Strategy & Value Proposition"]),
      },
      create: {
        name,
        targetAgencies: cleanStr(row["Target MoIB Agencies"]),
        coreModules: cleanStr(row["Core Reusable Modules"]),
        govtComplianceHooks: cleanStr(row["Mandatory Compliance & Govt. Hooks"]),
        pitchStrategy: cleanStr(row["Pitch Strategy & Value Proposition"]),
      },
    });
  }
  console.log(`Synced ${productRows.length} ProductPitchLine entries.`);

  // 5. Import Action_Plan_Top_Leads into Opportunities
  const leadRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    moibWb.Sheets["Action_Plan_Top_Leads"],
    { defval: null },
  );
  for (const row of leadRows) {
    const rank = Number(row["Rank"]);
    const targetAgency = cleanStr(row["Target Agency"]);
    const oppTitle = cleanStr(row["Flagship Pitch Opportunity"]);
    if (!rank || !targetAgency || !oppTitle) continue;

    // Find matching agency
    const matchedAgency = await prisma.agency.findFirst({
      where: {
        OR: [
          { shortCode: { equals: targetAgency, mode: "insensitive" } },
          { nameEn: { contains: targetAgency, mode: "insensitive" } },
        ],
      },
    });

    if (!matchedAgency) continue;

    const code = `LEAD-2026-0${rank}`;
    await prisma.opportunity.upsert({
      where: { opportunityCode: code },
      update: {
        titleEn: oppTitle,
        agencyId: matchedAgency.id,
        rankOrder: rank,
        whyNowTrigger: cleanStr(row["Why Now (2026 Trigger)"]),
        recommendedFirstStep: cleanStr(row["Recommended First Step"]),
        priority: rank <= 3 ? "CRITICAL" : "HIGH",
      },
      create: {
        opportunityCode: code,
        titleEn: oppTitle,
        agencyId: matchedAgency.id,
        rankOrder: rank,
        whyNowTrigger: cleanStr(row["Why Now (2026 Trigger)"]),
        recommendedFirstStep: cleanStr(row["Recommended First Step"]),
        stage: "QUALIFIED",
        opportunityType: "CUSTOM_ERP",
        priority: rank <= 3 ? "CRITICAL" : "HIGH",
        probabilityPct: rank <= 3 ? 65 : 50,
      },
    });
  }
  console.log(`Synced ${leadRows.length} ranked leads from Action_Plan_Top_Leads.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
