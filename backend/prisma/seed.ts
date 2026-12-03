import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding e-Governance Management System database...");

  // 1. Seed Software Catalog
  const softwareItems = [
    { name: "D-Nothi", category: "GOV_STANDARD" as const, vendorName: "a2i / BCC", isModernizationSignal: false },
    { name: "iBAS++", category: "GOV_STANDARD" as const, vendorName: "Finance Division", isModernizationSignal: false },
    { name: "e-GP", category: "GOV_STANDARD" as const, vendorName: "BPPA / CPTU", isModernizationSignal: false },
    { name: "GPMS", category: "GOV_STANDARD" as const, vendorName: "Cabinet Division", isModernizationSignal: false },
    { name: "myGov", category: "GOV_STANDARD" as const, vendorName: "a2i", isModernizationSignal: false },
    { name: "Google Forms", category: "SHADOW_IT_GAP" as const, vendorName: "Google", isModernizationSignal: true },
    { name: "Google Drive", category: "SHADOW_IT_GAP" as const, vendorName: "Google", isModernizationSignal: true },
    { name: "Static PDF", category: "SHADOW_IT_GAP" as const, vendorName: "Manual", isModernizationSignal: true },
    { name: "Legacy Portal", category: "LEGACY_PORTAL" as const, vendorName: "Various", isModernizationSignal: true },
    { name: "Custom ERP", category: "CUSTOM_ERP" as const, vendorName: "Various", isModernizationSignal: false },
    { name: "Mobile App", category: "MOBILE_APP" as const, vendorName: "Various", isModernizationSignal: false },
  ];

  const swMap = new Map<string, string>();
  for (const sw of softwareItems) {
    const record = await prisma.softwareCatalog.upsert({
      where: { name: sw.name },
      update: sw,
      create: sw,
    });
    swMap.set(sw.name, record.id);
  }

  // 2. Seed Internal PSL Employees (Key e-Gov, BD, PMO, BA, Tech staff from Sheet 1)
  const employeesData = [
    {
      employeeCode: "2023043910",
      nameEn: "Tahmid Afsar",
      nameBn: "তাহমিদ আফসার",
      employeeType: "Office Executive",
      departmentEn: "e-Governance",
      departmentBn: "ই-গভর্নেন্স",
      sectionEn: "Project Resource & Strategy",
      jobTitleEn: "Deputy Manager",
      jobTitleBn: "ডিপুটি ম্যানাজার",
      officeMobile: "01750021154",
      email: "tahmid.bd@pakizasoftware.com",
      employmentStatus: "Permanent",
    },
    {
      employeeCode: "2026062515",
      nameEn: "Ashaduzzaman Kanon",
      nameBn: "আসাদুজ্জামান কানন",
      employeeType: "Office Executive",
      departmentEn: "Business Development & PMO",
      sectionEn: "PMO",
      jobTitleEn: "Sr. Manager",
      jobTitleBn: "সিনিঃ ব্যবস্থাপক",
      officeMobile: "01918290387",
      email: "kanon@pakizasoftware.com",
      employmentStatus: "Probation",
    },
    {
      employeeCode: "2026062623",
      nameEn: "Md. Sajid Yamin",
      nameBn: "মো. সাজিদ ইয়ামিন",
      employeeType: "Office Executive",
      departmentEn: "Business Development",
      jobTitleEn: "Manager",
      jobTitleBn: "ব্যবস্থাপক",
      officeMobile: "01989061181",
      email: "sajidyaminshah@gmail.com",
      employmentStatus: "Probation",
    },
    {
      employeeCode: "2026062074",
      nameEn: "Ruhul Amin",
      employeeType: "Office Executive",
      departmentEn: "Project Management",
      sectionEn: "Business Analysis",
      jobTitleEn: "Manager",
      jobTitleBn: "ব্যবস্থাপক",
      officeMobile: "01711454627",
      email: "saikot@pakizasoftware.com",
      employmentStatus: "Probation",
    },
    {
      employeeCode: "2026062957",
      nameEn: "Md. Anisur Rashid",
      nameBn: "মোঃ আনিসুর রশিদ",
      employeeType: "Office Executive",
      departmentEn: "Implementation & Business Analysis",
      sectionEn: "HR Team (Implementation)",
      jobTitleEn: "Asst. Manager",
      officeMobile: "01767817177",
      email: "anisur.imp@pakizasoftware.com",
      employmentStatus: "Probation",
    },
    {
      employeeCode: "2026062958",
      nameEn: "Mohammad Shafaet Hossain",
      nameBn: "মোহাম্মদ শাফায়েত হোসেন",
      employeeType: "Office Executive",
      departmentEn: "Business Innovation",
      sectionEn: "WEB-Team",
      jobTitleEn: "Jr. Executive",
      officeMobile: "01716347453",
      email: "shafaet.inno@pakizasoftware.com",
      employmentStatus: "Probation",
    },
    {
      employeeCode: "2026060987",
      nameEn: "Shahadath Hossain Tamim",
      employeeType: "Office Executive",
      departmentEn: "Business Innovation",
      sectionEn: "WEB-Team",
      jobTitleEn: "Asst. Manager",
      officeMobile: "01846221715",
      email: "tamim.inno@pakizasoftware.com",
      employmentStatus: "Permanent",
    },
    {
      employeeCode: "2025053377",
      nameEn: "Md. Maruf Hossen",
      employeeType: "Office Executive",
      departmentEn: "Business Development",
      sectionEn: "Core Sales",
      jobTitleEn: "Asst. Manager",
      officeMobile: "01324726841",
      email: "maruf.bd@pakizasoftware.com",
      employmentStatus: "Permanent",
    },
  ];

  const empMap = new Map<string, string>();
  for (const emp of employeesData) {
    const rec = await prisma.internalEmployee.upsert({
      where: { employeeCode: emp.employeeCode },
      update: emp,
      create: emp,
    });
    empMap.set(emp.employeeCode, rec.id);
  }

  // 3. Seed Users
  const adminHash = await bcrypt.hash("Admin@2026", 10);
  const demoHash = await bcrypt.hash("Demo@2026", 10);

  await prisma.user.upsert({
    where: { email: "tahmid.bd@pakizasoftware.com" },
    update: { passwordHash: adminHash, role: "SUPER_ADMIN", fullName: "Tahmid Afsar", fullNameBn: "তাহমিদ আফসার" },
    create: {
      email: "tahmid.bd@pakizasoftware.com",
      passwordHash: adminHash,
      fullName: "Tahmid Afsar",
      fullNameBn: "তাহমিদ আফসার",
      role: "SUPER_ADMIN",
      employeeId: empMap.get("2023043910"),
    },
  });

  await prisma.user.upsert({
    where: { email: "demo@egov.gov.bd" },
    update: { passwordHash: demoHash, role: "EGOV_MANAGER", fullName: "Ashaduzzaman Kanon" },
    create: {
      email: "demo@egov.gov.bd",
      passwordHash: demoHash,
      fullName: "Ashaduzzaman Kanon",
      fullNameBn: "আসাদুজ্জামান কানন",
      role: "EGOV_MANAGER",
      employeeId: empMap.get("2026062515"),
    },
  });

  // 4. Seed Ministries
  const ministriesSeed = [
    { nameEn: "Ministry of Information and Broadcasting", nameBn: "তথ্য ও সম্প্রচার মন্ত্রণালয়", shortCode: "MOIB", fyBudgetCrore: 1110.0, portalUrl: "https://moi.gov.bd" },
    { nameEn: "Ministry of Fisheries and Livestock", nameBn: "মৎস্য ও প্রাণিসম্পদ মন্ত্রণালয়", shortCode: "MOFL", portalUrl: "https://mofl.gov.bd" },
    { nameEn: "Ministry of Agriculture", nameBn: "কৃষি মন্ত্রণালয়", shortCode: "MOA", portalUrl: "https://moa.gov.bd" },
    { nameEn: "Ministry of Expatriates' Welfare and Overseas Employment", shortCode: "MEWOE", portalUrl: "https://probashi.gov.bd" },
    { nameEn: "Ministry of Local Government, Rural Development and Co-operatives", divisionNameEn: "Local Government Division", shortCode: "MOLGRD", portalUrl: "https://lgd.gov.bd" },
    { nameEn: "Ministry of Health and Family Welfare", shortCode: "MOHFW", portalUrl: "https://mohfw.gov.bd" },
    { nameEn: "Ministry of Posts, Telecommunications and Information Technology", shortCode: "MPTIT", portalUrl: "https://ptd.gov.bd" },
    { nameEn: "Ministry of Education", shortCode: "MOE", portalUrl: "https://moedu.gov.bd" },
    { nameEn: "Ministry of Civil Aviation and Tourism", shortCode: "MOCAT", portalUrl: "https://mocat.gov.bd" },
    { nameEn: "Ministry of Food", shortCode: "MOF", portalUrl: "https://mofood.gov.bd" },
    { nameEn: "Ministry of Youth and Sports", shortCode: "MOYS", portalUrl: "https://moysports.gov.bd" },
    { nameEn: "Ministry of Water Resources", shortCode: "MOWR", portalUrl: "https://mowr.gov.bd" },
    { nameEn: "Ministry of Planning", shortCode: "MOP", portalUrl: "https://plandiv.gov.bd" },
    { nameEn: "Ministry of Land", shortCode: "MOL", portalUrl: "https://minland.gov.bd" },
    { nameEn: "Ministry of Science and Technology", shortCode: "MOST", portalUrl: "https://most.gov.bd" },
    { nameEn: "Ministry of Railways", shortCode: "MOR", portalUrl: "https://mor.gov.bd" },
  ];

  const minMap = new Map<string, string>();
  for (const m of ministriesSeed) {
    const rec = await prisma.ministry.upsert({
      where: { nameEn: m.nameEn },
      update: m,
      create: m,
    });
    minMap.set(m.shortCode!, rec.id);
  }

  // 5. Seed Agencies & Sheet 4 Intelligence
  const agenciesSeed = [
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Betar",
      shortCode: "Betar",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://betar.gov.bd",
      headquartersAddress: "National Broadcasting House, Agargaon, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Directorate General / Chief Engineer & IT Cell, National Broadcasting House, Agargaon, Dhaka",
      intel: {
        serviceArea: "State public radio broadcasting across 14+ regional AM/FM/SW centers, Central News Organization, Transcription Service, and commercial radio advertising.",
        existingSolutionSummary: "National Portal, Internal e-Services, Android App (Aug 2026), Google Forms for Newsreader/Artist Auditions, Ongoing Digital News Gathering tender.",
        realityCheckNotes: "High reliance on Google Forms for auditions and manual ad billing across 14+ stations makes this a strong quick-win modernization target.",
        pitchStance: "QUICK_WIN" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Audition Management Portal + Multi-Station Commercial Ad Billing ERP.",
        pitchDont: "Do not pitch basic live streaming app (already live Aug 2026).",
      },
      tags: ["D-Nothi", "GPMS", "iBAS++", "e-GP", "Google Forms", "Mobile App"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Cinema and Television Institute",
      shortCode: "BCTI",
      entityType: "INSTITUTE" as const,
      portalUrl: "https://bcti.gov.bd",
      headquartersAddress: "Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Chief Executive / Academic & Admin Wing, BCTI, Dhaka",
      intel: {
        serviceArea: "Academic diploma and short-term certificate courses in filmmaking, cinematography, editing, sound design, and TV journalism.",
        existingSolutionSummary: "National Portal (bcti.gov.bd), Google Forms for Online Admission Applications (active Nov 2026), manual student & equipment checkout registers.",
        realityCheckNotes: "Still using Google Forms for admissions as of Nov 2026 — one of the fastest, lowest-friction agencies to pitch an IEMS + Equipment Checkout bundle.",
        pitchStance: "QUICK_WIN" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch IEMS (Admission, Grading, Alumni) + Studio Equipment Checkout ERP.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "iBAS++", "Google Forms"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Film Archive",
      shortCode: "BFA",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://bfa.gov.bd",
      headquartersAddress: "Agargaon, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Director General / Film Officer & Archive IT Unit, Agargaon, Dhaka",
      intel: {
        serviceArea: "Collection, restoration, and preservation of Bangladeshi films, posters, stills, scripts, and journals; auditorium/seminar hall rentals.",
        existingSolutionSummary: "5+ fragmented subdomains: photo.bfa.gov.bd, book.bfa.gov.bd, form.bfa.gov.bd/booking/, Vault BFA & OFC BFA.",
        realityCheckNotes: "Already digitized partial assets across 5+ disconnected subdomains; strong pitch angle is consolidation, monetization, and vault preservation.",
        pitchStance: "HIGH_OPPORTUNITY" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Unified Digital Asset Management (DAM) + Auditorium/Book e-Commerce Consolidation.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "Legacy Portal"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Film Certification Board",
      shortCode: "BFCB",
      entityType: "COMMISSION" as const,
      portalUrl: "https://bfcb.gov.bd",
      headquartersAddress: "Totthya Bhaban, Ramna, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Vice Chairman / Secretary, BFCB, Totthya Bhaban, Ramna, Dhaka",
      intel: {
        serviceArea: "Reviewing, age-rating, and certifying local/foreign films, trailers, and documentaries (formerly Film Censor Board); cinema hall compliance.",
        existingSolutionSummary: "application.bfcb.gov.bd, Android App, Fee Calculator, 0 services on myGov, largely paper/physical-drive screening workflow.",
        realityCheckNotes: "Transitioned from Censor Board to Certification Board (age-rating framework), creating immediate need to upgrade legacy forms into a full rating & compliance workflow.",
        pitchStance: "POLICY_TAILWIND" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Age-Rating Certification Workflow + myGov Integration + Secure Digital Screening.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "Legacy Portal", "Mobile App"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Film Development Corporation",
      shortCode: "BFDC",
      entityType: "CORPORATION" as const,
      portalUrl: "https://fdc.gov.bd",
      headquartersAddress: "Tejgaon, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Managing Director / Project Director (E-Ticketing DPP), BFDC, Tejgaon, Dhaka",
      intel: {
        serviceArea: "Film production infrastructure (shooting floors, cameras, dubbing, editing), P-Film sanction, and Bangladesh Film City (Gazipur).",
        existingSolutionSummary: "Legacy mobile app, manual studio/equipment booking & billing, drafting Tk 50 Crore DPP for Nationwide E-Ticketing & Box Office System (May 2026), planned Entry Pass System.",
        realityCheckNotes: "CRITICAL REALITY CHECK: Cash crunch on BFDC Complex means pitch MUST focus on revenue-generating systems (E-Ticketing DPP, Floor/Film City Booking) or urgent security (Entry Pass).",
        pitchStance: "REVENUE_ONLY" as const,
        riskLevel: "HIGH" as const,
        pitchDo: "Pitch Tk 50 Cr E-Ticketing & Box Office DPP, Film City Booking Revenue System, or Security Entry Pass.",
        pitchDont: "Do NOT pitch non-revenue internal back-office software due to cash crunch.",
      },
      tags: ["D-Nothi", "GPMS", "Legacy Portal", "Mobile App"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Journalist Welfare Trust",
      shortCode: "BJWT",
      entityType: "TRUST" as const,
      portalUrl: "https://bjwt.gov.bd",
      headquartersAddress: "Totthya Bhaban, Ramna, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Managing Director, BJWT, Totthya Bhaban, Ramna, Dhaka",
      intel: {
        serviceArea: "Financial grants for distressed/injured/deceased journalists and families; medical assistance; scholarships/stipends.",
        existingSolutionSummary: "Static downloadable PDF forms (bjwt.gov.bd/pages/forms), manual sub-committee verification and disbursement.",
        realityCheckNotes: "100% reliant on static downloadable PDFs and manual verification — very clear pain point and strong social-impact justification for rapid digitalization.",
        pitchStance: "QUICK_WIN" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch End-to-End Online Grant & Scholarship Portal + Verification & iBAS++ Disbursement Workflow.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "iBAS++", "Static PDF"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Press Council",
      shortCode: "BPC",
      entityType: "COMMISSION" as const,
      portalUrl: "https://presscouncil.gov.bd",
      headquartersAddress: "Topkhana Road, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Secretary / Chairman's Office, Bangladesh Press Council, Topkhana Road, Dhaka",
      intel: {
        serviceArea: "Quasi-judicial body upholding press freedom & ethics; adjudicating complaints; Press Appeal Board hearings; print media journalist database.",
        existingSolutionSummary: "Basic web modules for Online Case/Appeal Filing & Journalist Registration; manual hearing scheduling & verdict archiving.",
        realityCheckNotes: "Strong policy tailwind in 2026 for an official Journalist Educational Qualification & National Database; directly pairs with Case Management.",
        pitchStance: "POLICY_TAILWIND" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch National Journalist Educational Qualification Database + Quasi-Judicial Case Management System.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "Legacy Portal"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Sangbad Sangstha",
      shortCode: "BSS",
      entityType: "CORPORATION" as const,
      portalUrl: "https://bssnews.net",
      headquartersAddress: "Purana Paltan, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Managing Director & Chief Editor / IT Wing, BSS, Purana Paltan, Dhaka",
      intel: {
        serviceArea: "National news agency gathering and syndicating Bangla & English wire news, features, and photos from 8+ bureaus and 64 districts.",
        existingSolutionSummary: "Public News Portal (bssnews.net), Corporate Portal, Ongoing Audio-Visual Project, manual/email wire distribution & subscriber billing.",
        realityCheckNotes: "Expanding into audio-visual content creates urgent need for multimedia NRCS, API syndication, and automated subscriber billing.",
        pitchStance: "HIGH_OPPORTUNITY" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Multimedia Newsroom Computer System (NRCS), API Syndication & Automated Subscriber Billing.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "Legacy Portal"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Bangladesh Television",
      shortCode: "BTV",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://btveservices.gov.bd",
      headquartersAddress: "BTV Bhaban, Rampura, Dhaka",
      mygovServiceCount: 7,
      targetProcuringOffice: "Office of the Senior System Analyst, BTV Bhaban, Rampura, Dhaka",
      intel: {
        serviceArea: "National terrestrial & satellite TV broadcasting, studio & OB van production, commercial airtime sales, TV licensing.",
        existingSolutionSummary: "BTV ERP (btveservices.gov.bd, updated Sept 2026), 7 Live myGov Ad Services, Awarded e-GP Tender (May-June 2026) for Streaming Cloud & Mobile Apps.",
        realityCheckNotes: "CRITICAL REALITY CHECK: Do NOT pitch basic live-streaming apps (already awarded in May-June 2026) or basic ERP. Pitch Airtime Traffic/Ad Billing ERP, Studio/OB Van Scheduling, and Enterprise MAM.",
        pitchStance: "DO_NOT_PITCH" as const,
        riskLevel: "CRITICAL" as const,
        pitchDo: "Only pitch Airtime Traffic / Ad Billing ERP, Studio & OB Van Scheduling, or Enterprise MAM.",
        pitchDont: "Do NOT pitch basic live-streaming apps (tender awarded May-June 2026) or basic ERP.",
      },
      tags: ["D-Nothi", "iBAS++", "e-GP", "myGov", "Custom ERP", "Mobile App"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Department of Films and Publications",
      shortCode: "DFP",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://dfp.gov.bd",
      headquartersAddress: "Totthya Bhaban, Ramna, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Director General / Advertisement & Registration Wing, DFP, Totthya Bhaban, Ramna, Dhaka",
      intel: {
        serviceArea: "Newspaper/periodical registration & name clearance, circulation audit (584+ newspapers), govt ad rate fixation & billing, documentary production.",
        existingSolutionSummary: "Static PDF lists for registered newspapers, circulation & ad rates; largely manual circulation auditing and govt ad bill processing.",
        realityCheckNotes: "Highest operational pain point in MoIB: manual circulation audits and ad billing across 584+ newspapers face heavy transparency scrutiny. Huge value proposition for ERP + NBR VAT/Tax.",
        pitchStance: "HIGH_OPPORTUNITY" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Newspaper Registration, Automated Circulation Audit & Govt Ad Billing ERP with NBR VAT/Tax integration.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "iBAS++", "Static PDF"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Directorate of Mass Communication",
      shortCode: "DMC",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://masscommunication.gov.bd",
      headquartersAddress: "Totthya Bhaban, 112 Circuit House Rd, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "DG-DMC (Deputy Director, Totthya Bhaban) & Project Director (District Info Complex)",
      intel: {
        serviceArea: "Grassroots publicity across 68 district/upazila information offices (open-air film shows, LED vans, disaster publicity).",
        existingSolutionSummary: "Minimal e-services, uses Google Drive links for disaster/flood publicity tracking! Active 2026 Project: Construction of Modern Information Complexes at District Level.",
        realityCheckNotes: "Strong active infrastructure budget in 2026 while still tracking field campaigns on Google Drive — ideal opening for a Field Monitoring + District Cineplex/Hall Management ERP.",
        pitchStance: "QUICK_WIN" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Field Campaign & LED Van Monitoring App + District Info Complex Hall/Cineplex Management ERP.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "e-GP", "Google Drive"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Information Commission",
      shortCode: "IC",
      entityType: "COMMISSION" as const,
      portalUrl: "https://infocom.gov.bd",
      headquartersAddress: "Agargaon, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Secretary / Director (Admin & IT), Information Commission, Agargaon, Dhaka",
      intel: {
        serviceArea: "Enforcing the Right to Information (RTI) Act 2009; receiving & adjudicating citizen complaints/appeals; training Designated Officers.",
        existingSolutionSummary: "RTI Online Tracking System (rtitracking.infocom.gov.bd built with Dnet, plain http://), static PDF hearing schedules.",
        realityCheckNotes: "CRITICAL REALITY CHECK: As of Nov 30, 2026, contradictory sections in RTI Act 2009 were flagged and Information Commissioner appointments are pending. Keep on Watchlist until reconstituted.",
        pitchStance: "WATCHLIST" as const,
        riskLevel: "HIGH" as const,
        pitchDo: "Monitor for Commissioner reconstitution, then pitch HTTPS RTI Tracking & Case Hearing Modernization.",
        pitchDont: "Do not push immediate commercial pitch while Commission appointments are pending.",
      },
      tags: ["D-Nothi", "GPMS", "Legacy Portal", "Static PDF"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "National Institute of Mass Communication",
      shortCode: "NIMCO",
      entityType: "INSTITUTE" as const,
      portalUrl: "https://nimc.gov.bd",
      headquartersAddress: "Darus Salam, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Director General / Director (Training & Engineering), NIMCO, Darus Salam, Dhaka",
      intel: {
        serviceArea: "Professional training for BCS (Information) cadre officers, broadcast engineers, and media professionals; hostel, auditorium & studio facilities.",
        existingSolutionSummary: "Basic Online Training Application form (nimc.gov.bd/views/nimc-apply-online), static course PDFs, manual hostel/studio allocation.",
        realityCheckNotes: "Currently has only a single-page online application form; easy expansion into a full TMS/LMS + Hostel & Studio Booking ERP.",
        pitchStance: "QUICK_WIN" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Training Management System (TMS/LMS) + Hostel & Studio Booking ERP.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "iBAS++", "Static PDF"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Press Information Department",
      shortCode: "PID",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://pressinform.gov.bd",
      headquartersAddress: "Bangladesh Secretariat, Dhaka",
      mygovServiceCount: 14,
      targetProcuringOffice: "Principal Information Officer (PIO) / Protocol & IT Section, PID, Bangladesh Secretariat, Dhaka",
      intel: {
        serviceArea: "Official govt press releases/handouts, Press Accreditation Cards, official photography/archiving, monitoring negative news reports.",
        existingSolutionSummary: "14 Live myGov Services (8 Accreditation + 6 Online News Portal/IPTV), static web pages for daily handouts & negative news.",
        realityCheckNotes: "Already strong on myGov for accreditation & portal registration; do NOT pitch basic forms. Focus on AI Media Monitoring (Negative News tracking) and AI Photo Archiving.",
        pitchStance: "HIGH_OPPORTUNITY" as const,
        riskLevel: "MEDIUM" as const,
        pitchDo: "Pitch AI Media Monitoring (Negative News & Protibad) + AI-Tagged Official Photo Archive.",
        pitchDont: "Do NOT pitch accreditation forms or portal registration (already live on myGov).",
      },
      tags: ["D-Nothi", "GPMS", "myGov", "Legacy Portal"],
    },
    {
      ministryCode: "MOIB",
      nameEn: "Press Institute Bangladesh",
      shortCode: "PIB",
      entityType: "INSTITUTE" as const,
      portalUrl: "https://pib.gov.bd",
      headquartersAddress: "Circuit House Road, Dhaka",
      mygovServiceCount: 0,
      targetProcuringOffice: "Director General / BanglaFact & Research/Library Wing, PIB, Circuit House Road, Dhaka",
      intel: {
        serviceArea: "Journalist training across 64 districts, PGD in Journalism, fact-checking (BanglaFact), press library & newspaper archive (1977–present).",
        existingSolutionSummary: "Muktopaath e-Learning, BanglaFact monitoring 800+ FB & 100+ X accounts, News Clipping Archive mostly hard copy (no soft copies after 2012!).",
        realityCheckNotes: "MAJOR 2026 OPPORTUNITY: BanglaFact is a high-visibility flagship initiative fighting AI misinformation, while the 1977-present newspaper archive has a massive digitization gap (no soft copies after 2012).",
        pitchStance: "HIGH_OPPORTUNITY" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch AI Misinformation / BanglaFact Monitoring Platform + OCR Newspaper Archive Digitization (2013–2026).",
        pitchDont: null,
      },
      tags: ["D-Nothi", "GPMS", "Legacy Portal"],
    },
    {
      ministryCode: "MOFL",
      nameEn: "Department of Fisheries",
      nameBn: "মৎস্য অধিদপ্তর",
      shortCode: "DoF",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://fisheries.gov.bd",
      headquartersAddress: "Matshya Bhaban, Ramna, Dhaka-1000",
      mygovServiceCount: 0,
      targetProcuringOffice: "Director General / ICT & Project Wings, Matshya Bhaban, Dhaka",
      intel: {
        serviceArea: "Fisheries resource development, conservation, hatcheries, and supply-chain management across 64 districts.",
        existingSolutionSummary: "Multiple active ADP/DPP mother projects containing dedicated software budget allocations (Tk 2L to 110L).",
        realityCheckNotes: "6 active DPP/ADP projects identified with explicit software budget components totaling over 230 Lakh.",
        pitchStance: "HIGH_OPPORTUNITY" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Follow up on active ADP software components (Kuchia Supply Chain 110L, Climate Smart 60L, Farm Infra 33.5L).",
        pitchDont: null,
      },
      tags: ["D-Nothi", "iBAS++", "e-GP"],
    },
    {
      ministryCode: "MOFL",
      nameEn: "Department of Livestock Services",
      shortCode: "DLS",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://dls.gov.bd",
      headquartersAddress: "Krishi Khamar Sarak, Farmgate, Dhaka-1215",
      mygovServiceCount: 0,
      targetProcuringOffice: "Director General, DLS, Farmgate, Dhaka",
      intel: {
        serviceArea: "Livestock extension, Black Bengal goat & sheep pilot projects, veterinary services.",
        existingSolutionSummary: "Active pilot DPP (Code: 224410500) with 15 Lakh software allocation.",
        realityCheckNotes: "Black Bengal Goat & Sheep Pilot Project (Code 224410500) mapped to DLS.",
        pitchStance: "HIGH_OPPORTUNITY" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch livestock beneficiary & breeding tracking software for Project 224410500.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "iBAS++"],
    },
    {
      ministryCode: "MPTIT",
      nameEn: "Bangladesh Satellite Company Ltd.",
      shortCode: "BSCL",
      entityType: "CORPORATION" as const,
      portalUrl: "https://bscl.portal.gov.bd",
      headquartersAddress: "116, SEL Rose-N-Dale (7th & 8th Floor), Kazi Nazrul Islam Avenue, Dhaka-1205",
      mygovServiceCount: 0,
      targetProcuringOffice: "Assistant Manager (IT), BSCL",
      intel: {
        serviceArea: "National satellite operations and enterprise connectivity services.",
        existingSolutionSummary: "Identified ERP requirement via direct IT focal contact.",
        realityCheckNotes: "Warm focal contact available (Mojahidul Islam, Assistant Manager IT).",
        pitchStance: "QUICK_WIN" as const,
        riskLevel: "LOW" as const,
        pitchDo: "Pitch Enterprise ERP (HR, Finance, Billing, Inventory) tailored for BSCL.",
        pitchDont: null,
      },
      tags: ["D-Nothi", "e-GP"],
    },
    {
      ministryCode: "MOA",
      nameEn: "Department of Agricultural Extension",
      shortCode: "DAE",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://dae.gov.bd",
      headquartersAddress: "Khamarbari, Farmgate, Dhaka-1215",
      mygovServiceCount: 0,
      targetProcuringOffice: "TARAPS Wing, Room 621, 1st Building (5th Floor), Khamarbari",
      tags: ["D-Nothi", "iBAS++"],
    },
    {
      ministryCode: "MEWOE",
      nameEn: "Bureau of Manpower, Employment and Training",
      shortCode: "BMET",
      entityType: "DIRECTORATE" as const,
      portalUrl: "https://bmet.gov.bd",
      headquartersAddress: "89/2 Kakrail, Dhaka-1000",
      mygovServiceCount: 0,
      tags: ["D-Nothi"],
    },
    {
      ministryCode: "MEWOE",
      nameEn: "Wage Earners' Welfare Board",
      shortCode: "WEWB",
      entityType: "AUTONOMOUS" as const,
      portalUrl: "https://wewb.gov.bd",
      headquartersAddress: "Probashi Kallyan Bhaban, Eskaton Garden Road, Dhaka-1000",
      mygovServiceCount: 0,
      tags: ["D-Nothi"],
    },
    {
      ministryCode: "MOLGRD",
      nameEn: "Dhaka Water Supply and Sewerage Authority",
      shortCode: "DWASA",
      entityType: "AUTONOMOUS" as const,
      portalUrl: "https://dwasa.org.bd",
      headquartersAddress: "WASA Bhaban, 98 Kazi Nazrul Islam Avenue, Kawran Bazar, Dhaka",
      mygovServiceCount: 0,
      tags: ["D-Nothi", "iBAS++"],
    },
  ];

  const agencyMap = new Map<string, string>();
  for (const ag of agenciesSeed) {
    const ministryId = minMap.get(ag.ministryCode);
    const created = await prisma.agency.upsert({
      where: { nameEn_ministryId: { nameEn: ag.nameEn, ministryId: ministryId! } },
      update: {
        nameBn: ag.nameBn,
        shortCode: ag.shortCode,
        entityType: ag.entityType,
        portalUrl: ag.portalUrl,
        headquartersAddress: ag.headquartersAddress,
        mygovServiceCount: ag.mygovServiceCount,
        targetProcuringOffice: ag.targetProcuringOffice,
      },
      create: {
        ministryId,
        nameEn: ag.nameEn,
        nameBn: ag.nameBn,
        shortCode: ag.shortCode,
        entityType: ag.entityType,
        portalUrl: ag.portalUrl,
        headquartersAddress: ag.headquartersAddress,
        mygovServiceCount: ag.mygovServiceCount,
        targetProcuringOffice: ag.targetProcuringOffice,
      },
    });
    agencyMap.set(ag.shortCode, created.id);

    if (ag.intel) {
      await prisma.agencyIntelligence.upsert({
        where: { agencyId: created.id },
        update: ag.intel,
        create: { agencyId: created.id, ...ag.intel },
      });
    }

    if (ag.tags) {
      for (const tag of ag.tags) {
        const swId = swMap.get(tag);
        if (swId) {
          await prisma.agencyExistingSolution.upsert({
            where: { agencyId_softwareId: { agencyId: created.id, softwareId: swId } },
            update: {},
            create: { agencyId: created.id, softwareId: swId, status: "ACTIVE" },
          });
        }
      }
    }
  }

  // 6. Seed Key Contacts from Sheet 3
  const bsclId = agencyMap.get("BSCL");
  const daeId = agencyMap.get("DAE");
  const dwasaId = agencyMap.get("DWASA");

  if (bsclId) {
    await prisma.agencyContact.createMany({
      data: [
        {
          agencyId: bsclId,
          fullName: "Mojahidul Islam",
          designation: "Assistant Manager (IT)",
          additionalCharges: "Assistant Manager (General Services) (Additional Charges)",
          officeAddress: "116, SEL Rose-N-Dale (7th & 8th Floor), Kazi Nazrul Islam Avenue, Dhaka-1205",
          mobile: "01955384162",
          profileUrl: "https://bscl.portal.gov.bd/pages/officers/%E0%A6%AE%E0%A7%81%E0%A6%9C%E0%A6%BE%E0%A6%B9%E0%A6%BF%E0%A6%A6%E0%A7%81%E0%A6%B2-%E0%A6%87%E0%A6%B8%E0%A6%B2%E0%A6%BE%E0%A6%AE-pxhksc-698858f99ecf2746593f2830",
          isPrimaryFocal: true,
        },
      ],
      skipDuplicates: true,
    });
  }

  if (daeId) {
    await prisma.agencyContact.createMany({
      data: [
        {
          agencyId: daeId,
          fullName: "Project Director (TARAPS)",
          designation: "Project Director",
          subUnitOrRoom: "TARAPS: Room 621, 1st Building (5th Floor)",
          officeAddress: "Khamarbari, Farmgate, Dhaka-1215",
          landline: "+8802223314883",
          email: "pd.taraps@gmail.com",
          isPrimaryFocal: true,
        },
      ],
      skipDuplicates: true,
    });
  }

  if (dwasaId) {
    await prisma.agencyContact.createMany({
      data: [
        {
          agencyId: dwasaId,
          fullName: "SWTP (Maintenance) Division",
          designation: "Maintenance Division",
          officeAddress: "Dhalpur, North Jatrabari, Dhaka-1204",
          landline: "02-7553397",
          isPrimaryFocal: false,
        },
      ],
      skipDuplicates: true,
    });
  }

  // 7. Seed Mother Projects (Sheet 2)
  const dofId = agencyMap.get("DoF");
  const dlsId = agencyMap.get("DLS");

  const motherProjectsSeed = [
    {
      agencyId: dofId,
      adpProjectCode: "224310500",
      titleBn: "পার্বত্য চট্টগ্রাম অঞ্চলে মৎস্য সম্পদ উন্নয়ন (১ম সংশোধিত)",
      titleEn: "Fisheries Resource Development in Chattogram Hill Tracts (1st Revised)",
      revisionLabel: "১ম সংশোধিত",
      totalCostLakh: 11827.5,
      gobCostLakh: 11827.5,
      paCostLakh: 0,
      softwareAllocationLakh: 2.0,
    },
    {
      agencyId: dofId,
      adpProjectCode: "224329800",
      titleBn: "দেশীয় প্রজাতির মাছ এবং শামুক সংরক্ষণ ও উন্নয়ন প্রকল্প (১ম সংশোধিত)",
      titleEn: "Conservation & Development of Indigenous Fish and Snail Species (1st Revised)",
      revisionLabel: "১ম সংশোধিত",
      totalCostLakh: 19500.0,
      gobCostLakh: 19500.0,
      paCostLakh: 0,
      softwareAllocationLakh: 10.0,
    },
    {
      agencyId: dofId,
      adpProjectCode: "224423300",
      titleBn: "বাংলাদেশের নির্বাচিত এলাকায় সমাজভিত্তিক কুচিয়া সংরক্ষণ, চাষ উন্নয়ন এবং সাপ্লাই চেইন ব্যবস্থাপনা প্রকল্প",
      titleEn: "Community-based Eel (Kuchia) Conservation, Culture & Supply Chain Management",
      totalCostLakh: 2807.17,
      gobCostLakh: 2807.17,
      paCostLakh: 0,
      softwareAllocationLakh: 110.0,
    },
    {
      agencyId: dlsId,
      adpProjectCode: "224410500",
      titleBn: "বিশুদ্ধ জাতের ব্ল্যাক বেঙ্গল ছাগল ও দেশীয় ভেড়া সম্প্রসারণে পাইলট প্রকল্প",
      titleEn: "Pilot Project for Purebred Black Bengal Goat & Indigenous Sheep Expansion",
      totalCostLakh: 3052.88,
      gobCostLakh: 3052.88,
      paCostLakh: 0,
      softwareAllocationLakh: 15.0,
    },
    {
      agencyId: dofId,
      adpProjectCode: "224400600",
      titleBn: "বিদ্যমান সরকারি মৎস্য খামারসমূহের সক্ষমতা ও মৎস্য উৎপাদন বৃদ্ধির লক্ষ্যে অবকাঠামো উন্নয়ন প্রকল্প (১ম পর্যায়) (১ম সংশোধিত)",
      titleEn: "Infrastructure Development for Govt Fish Farms Capacity & Production (Phase 1, 1st Rev)",
      revisionLabel: "১ম সংশোধিত",
      totalCostLakh: 40840.0,
      gobCostLakh: 40840.0,
      paCostLakh: 0,
      softwareAllocationLakh: 33.5,
    },
    {
      agencyId: dofId,
      adpProjectCode: "224349500",
      titleBn: "ক্লাইমেট স্মার্ট এগ্রিকালচারাল এন্ড ওয়াটার ম্যানেজমেন্ট প্রজেক্ট (মৎস্য অধিদপ্তর অংশ) (২য় সংশোধিত)",
      titleEn: "Climate Smart Agricultural & Water Management Project (DoF Part, 2nd Revised)",
      revisionLabel: "২য় সংশোধিত",
      totalCostLakh: 11165.0,
      gobCostLakh: 1340.0,
      paCostLakh: 9825.0,
      softwareAllocationLakh: 60.0,
    },
  ];

  const mpMap = new Map<string, string>();
  for (const mp of motherProjectsSeed) {
    const rec = await prisma.motherProject.upsert({
      where: { adpProjectCode: mp.adpProjectCode },
      update: mp,
      create: mp,
    });
    mpMap.set(mp.adpProjectCode, rec.id);
  }

  // 8. Seed Software Opportunities
  const tahmidId = empMap.get("2023043910");
  const kanonId = empMap.get("2026062515");
  const sajidId = empMap.get("2026062623");
  const ruhulId = empMap.get("2026062074");

  const oppsSeed = [
    {
      opportunityCode: "OPP-2026-0001",
      titleEn: "Kuchia Supply Chain & Farmer MIS (DPP Software Component)",
      agencyId: dofId!,
      motherProjectId: mpMap.get("224423300"),
      ownerEmployeeId: tahmidId,
      stage: "QUALIFIED" as const,
      opportunityType: "DPP_SOFTWARE" as const,
      estimatedBudgetLakh: 110.0,
      probabilityPct: 60,
      priority: "HIGH" as const,
      pitchAngle: "Dedicated 110 Lakh software budget inside approved GoB DPP 224423300.",
    },
    {
      opportunityCode: "OPP-2026-0002",
      titleEn: "Climate Smart Fisheries Monitoring & GIS Dashboard",
      agencyId: dofId!,
      motherProjectId: mpMap.get("224349500"),
      ownerEmployeeId: ruhulId,
      stage: "IDENTIFIED" as const,
      opportunityType: "DPP_SOFTWARE" as const,
      estimatedBudgetLakh: 60.0,
      probabilityPct: 45,
      priority: "HIGH" as const,
      pitchAngle: "World Bank/PA funded component (PA 9,825L) with 60L software allocation.",
    },
    {
      opportunityCode: "OPP-2026-0003",
      titleEn: "DFP Newspaper Circulation Audit & Govt Ad Billing ERP + NBR VAT",
      agencyId: agencyMap.get("DFP")!,
      ownerEmployeeId: tahmidId,
      stage: "PROPOSAL_SENT" as const,
      opportunityType: "CUSTOM_ERP" as const,
      estimatedBudgetLakh: 185.0,
      probabilityPct: 70,
      priority: "CRITICAL" as const,
      pitchAngle: "Solves transparency scrutiny across 584+ newspapers with automated circulation & VAT/Tax billing.",
    },
    {
      opportunityCode: "OPP-2026-0004",
      titleEn: "PIB BanglaFact AI Misinformation & 2013–2026 Archive Digitization",
      agencyId: agencyMap.get("PIB")!,
      ownerEmployeeId: kanonId,
      stage: "DEMO_PRESENTED" as const,
      opportunityType: "AI_ARCHIVE_MONITORING" as const,
      estimatedBudgetLakh: 240.0,
      probabilityPct: 65,
      priority: "CRITICAL" as const,
      pitchAngle: "High-visibility 2026 flagship BanglaFact + OCR clipping archive gap (post-2012).",
    },
    {
      opportunityCode: "OPP-2026-0005",
      titleEn: "BSCL Enterprise ERP (HR, Finance, Satellite Billing)",
      agencyId: bsclId!,
      ownerEmployeeId: sajidId,
      stage: "CONTACTED" as const,
      opportunityType: "CUSTOM_ERP" as const,
      estimatedBudgetLakh: 120.0,
      probabilityPct: 50,
      priority: "HIGH" as const,
      pitchAngle: "Direct IT focal contact (Mojahidul Islam) requested ERP scope.",
    },
    {
      opportunityCode: "OPP-2026-0006",
      titleEn: "BCTI Integrated Education (IEMS) & Equipment Checkout Bundle",
      agencyId: agencyMap.get("BCTI")!,
      ownerEmployeeId: tahmidId,
      stage: "QUALIFIED" as const,
      opportunityType: "MYGOV_DIGITIZATION" as const,
      estimatedBudgetLakh: 45.0,
      probabilityPct: 75,
      priority: "MEDIUM" as const,
      pitchAngle: "Quick-win replacement for Google Forms admissions & manual studio gear registers.",
    },
    {
      opportunityCode: "OPP-2026-0007",
      titleEn: "BFDC Nationwide E-Ticketing & Box Office DPP Bid",
      agencyId: agencyMap.get("BFDC")!,
      ownerEmployeeId: kanonId,
      stage: "TENDER_EGP" as const,
      opportunityType: "E_GP_TENDER" as const,
      estimatedBudgetLakh: 500.0,
      probabilityPct: 40,
      priority: "CRITICAL" as const,
      pitchAngle: "Revenue-generating consortium bid aligned with Tk 50 Crore DPP.",
    },
    {
      opportunityCode: "OPP-2026-0008",
      titleEn: "BJWT Online Grant & Scholarship Disbursement Portal",
      agencyId: agencyMap.get("BJWT")!,
      ownerEmployeeId: sajidId,
      stage: "IDENTIFIED" as const,
      opportunityType: "MYGOV_DIGITIZATION" as const,
      estimatedBudgetLakh: 38.0,
      probabilityPct: 65,
      priority: "MEDIUM" as const,
      pitchAngle: "Replaces 100% static PDF forms with end-to-end verification & iBAS++ payout tracking.",
    },
  ];

  for (const opp of oppsSeed) {
    await prisma.opportunity.upsert({
      where: { opportunityCode: opp.opportunityCode },
      update: opp,
      create: opp,
    });
  }

  // 9. Seed Upcoming Activities (for Dashboard Follow-up Widget)
  const existingActivities = await prisma.activity.count();
  if (existingActivities === 0) {
    const dfpOpp = await prisma.opportunity.findUnique({ where: { opportunityCode: "OPP-2026-0003" } });
    const pibOpp = await prisma.opportunity.findUnique({ where: { opportunityCode: "OPP-2026-0004" } });
    const bsclOpp = await prisma.opportunity.findUnique({ where: { opportunityCode: "OPP-2026-0005" } });

    await prisma.activity.createMany({
      data: [
        {
          agencyId: agencyMap.get("DFP"),
          opportunityId: dfpOpp?.id,
          employeeId: tahmidId,
          activityType: "MEETING",
          summary: "Follow-up meeting with DG Advertisement Wing on 584+ newspaper audit workflow",
          nextFollowUpAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
        },
        {
          agencyId: agencyMap.get("PIB"),
          opportunityId: pibOpp?.id,
          employeeId: kanonId,
          activityType: "DEMO",
          summary: "Present OCR digitization & BanglaFact AI dashboard PoC to PIB Research Wing",
          nextFollowUpAt: new Date(Date.now() + 1000 * 60 * 60 * 48),
        },
        {
          agencyId: bsclId,
          opportunityId: bsclOpp?.id,
          employeeId: sajidId,
          activityType: "CALL",
          summary: "Call Mojahidul Islam (AM IT) to confirm ERP technical specification meeting",
          nextFollowUpAt: new Date(Date.now() + 1000 * 60 * 60 * 72),
        },
      ],
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
