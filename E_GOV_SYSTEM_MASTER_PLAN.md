# e-Governance Management System — Master Plan & System Architecture

> **Stack:** Next.js (App Router, TypeScript, Tailwind CSS) · Express.js (TypeScript REST API) · PostgreSQL 16  
> **UI Design Reference:** CRIPTON HRIS (`/Volumes/Office Files/1. Projects/criptonhris`)  
> **Core Principle:** Replace fragmented, error-prone Excel sheets with a **fast, bilingual (EN + বাংলা), zero-friction e-Governance Command Center** that keeps Excel's speed while adding relational integrity, pitch-risk guardrails, and executive visibility.

---

## Table of Contents

1. [Executive Summary & Why Move Beyond Excel](#1-executive-summary--why-move-beyond-excel)
2. [Deep Audit of Existing Excel Data (4 Sheets Analyzed)](#2-deep-audit-of-existing-excel-data-4-sheets-analyzed)
3. [UI/UX Design System Specification (Grounded in CRIPTON HRIS)](#3-uiux-design-system-specification-grounded-in-cripton-hris)
4. [Information Architecture, Navigation & Screen Specifications](#4-information-architecture-navigation--screen-specifications)
5. [Full-Stack System Architecture (Next.js + Express + PostgreSQL)](#5-full-stack-system-architecture-nextjs--express--postgresql)
6. [PostgreSQL Database Design & ERD](#6-postgresql-database-design--erd)
7. [Express.js REST API Specification](#7-expressjs-rest-api-specification)
8. [User-Friendliness & 30-Second Excel Migration Strategy](#8-user-friendliness--30-second-excel-migration-strategy)
9. [Phased Implementation Roadmap](#9-phased-implementation-roadmap)

---

## 1. Executive Summary & Why Move Beyond Excel

Your team currently tracks e-Governance business development, government agency intelligence, ADP/DPP software projects, ministry focal contacts, and internal Pakiza Software Limited (PSL) staff across **four disconnected Excel sheets**. While Excel is quick for ad-hoc notes, it creates severe operational bottlenecks:

- **No Relational Links:** A Fisheries DPP project (`224310500`) in Sheet 2 is not linked to `Department of Fisheries (DoF)` in Sheet 3, nor to the responsible PSL `e-Governance` / `Business Development` owner in Sheet 1.
- **Financial & Metadata Trapped in Text Strings:** Mother project budgets (`11,827.5 Lakh`), GoB vs. PA (Project Aid) split, and `Project code` are buried inside multiline `Project Description` cells, making automated reporting impossible.
- **Hidden Pitch Risks:** Critical 2026 intelligence (such as *"Do NOT pitch basic live-streaming apps to BTV — already awarded"* or *"BFDC cash crunch — pitch revenue-generating systems only"* or *"Information Commission on Watchlist"*) sits in long text cells with no visual warning flags.
- **Dirty & Duplicated Data:** Broken `SL` sequences (`SL 7` duplicated in Sheet 3, jumps from `10` to `14` in Sheet 2), `0000-01-01` invalid dates, missing leading zeros on BD phone numbers (`1713060063`), typos (`Pesion`, `Pairlament`), and inconsistent casing (`Probation` vs `probation`).

### Product Goal
Build a **unified, ultra-user-friendly e-Governance Management Platform** matching the exact visual polish of **CRIPTON HRIS** so your team feels at home immediately—combining **spreadsheet-speed inline editing**, **smart Excel import**, **`⌘K` instant navigation**, **bilingual EN/বাংলা views**, and **actionable pitch-intelligence guardrails**.

---

## 2. Deep Audit of Existing Excel Data (4 Sheets Analyzed)

### 2.1 Sheet-by-Sheet Inventory & Findings

| Sheet | Domain | Rows / Columns | Key Fields Observed | Data Quality Issues & Gaps Found |
| :--- | :--- | :--- | :--- | :--- |
| **Sheet 1** | **Internal Team / HRIS Master** | 63 employees, 60 columns | `ID`, `Name`, `Name (BNG)`, `Type`, `Department`, `Section`, `Unit` (`PSL`), `Job Title`, `Grade`, `Duty Shift`, `NID`, `Mobile`, `Email`, `Basic/Current Salary`, `Bank` | • Missing leading `0` in phones (`1713060063`, `1324726841`)<br>• Invalid dates (`0000-01-01` in Shift Start Date)<br>• English copied into `(BNG)` columns or left blank<br>• Inconsistent capitalization (`probation`/`Probation`, `single`/`unmarried`, `Dutch-Bangla Bank Ltd.`/`Dutch Bangla Bank Limited`) |
| **Sheet 2** | **Gov. Software Projects (ADP / DPP)** | 11 data rows + empty Ministry placeholders | `Ministry / Division`, `Implementing Agency`, `Mother Project`, `Software Project Name`, `Project Description`, `Current Stage`, `Estimated Budget (Lakh)`, `Contact Point` | • `Project code` (`224310500`), Total Cost, GoB, PA, and Software Cost are mixed in one text cell<br>• `Current Stage` and `Contact Point` are 100% empty<br>• Agencies (`Parjatan Corporation`, `MILK Vita`, `UGC`) entered in the `Ministry` column<br>• Row 4 (`Black Bengal Goat`) missing Agency (`DLS`)<br>• Typos (`Pesion`, `Pairlament`), skipped `SL` (`10 -> 14`) |
| **Sheet 3** | **Ministry, Agency & Focal Contacts** | 17 rows (incl. 9 empty skeletons) | `Ministry / Division`, `Implementing Agency`, `Name & Designation`, `Contact`, `Project Opportunities`, `Profile URL` | • Duplicate `SL = 7` (`DAE` and `Bangladesh Satellite Company Ltd.`)<br>• Address, website, room no., tel, and email stuffed into single `Contact` cell<br>• 9 ministries (`Food`, `Youth & Sports`, `Education`, `MoIB`, etc.) have zero agency/contact rows |
| **Sheet 4** | **Agency Digital Landscape & 2026 Intelligence (MoIB)** | 16 MoIB entities + `(Org.)` lookup list | `Agency`, `Service Area`, `Existing Solution`, `Existing Software`, `2026 Reality Check & Risks`, `Target IT / Procuring Office` | • `Existing Software` column is 100% empty (needs structured software tags like `D-Nothi`, `iBAS++`, `e-GP`, `GPMS`, `myGov`, `Google Forms`)<br>• Rich strategic pitch alerts (`CRITICAL REALITY CHECK`, `Do NOT pitch`, `Watchlist`, `Quick-Win`, `Tk 50 Crore DPP`) buried inside prose |

### 2.2 Entity Relationship Discovery Across Sheets

All four sheets connect into a single relational domain:

1. **Sheet 3 + Sheet 4** share **Ministries & Implementing Agencies** (e.g., *Ministry of Information and Broadcasting* in Sheet 3 Row 11 expands into the 16 MoIB entities in Sheet 4; *Department of Fisheries* in Sheet 3 Row 6 is the agency for Rows 1–3, 5–6 in Sheet 2).
2. **Sheet 2** tracks **Mother Projects (ADP/DPP)** belonging to an **Agency**, and **Software Project Opportunities** carved out of those Mother Projects (or standalone agency pitches like `ERP` for BSCL or `E-Ticketing DPP` for BFDC).
3. **Sheet 4** provides the **Digital Readiness, Existing Govt Stack & Pitch Strategy** that qualifies whether a Sheet 2/Sheet 3 **Opportunity** should be pursued (`Quick Win`, `Revenue-First Only`, `Watchlist`, or `Do Not Pitch`).
4. **Sheet 1** provides the **Internal PSL Team Pool** (`e-Governance`, `Business Development`, `Business Development & PMO`, `Project Management`, `Implementation & Business Analysis`, `Business Innovation`, `Core Development`, `SQA`) who own accounts, prepare proposals, and execute awarded projects.

---

## 3. UI/UX Design System Specification (Grounded in CRIPTON HRIS)

To keep visual consistency across your company's product ecosystem, the e-Governance UI directly adopts the **CRIPTON HRIS** design tokens, layout geometry, typography hierarchy, and component behavior analyzed from `/Volumes/Office Files/1. Projects/criptonhris`.

### 3.1 Color Palette & Theme Tokens (`styles.css` OKLCH System)

| Token | Light Mode (`:root`) | Dark Mode (`.dark`) | Usage |
| :--- | :--- | :--- | :--- |
| `--background` | `oklch(0.965 0.01 250)` (Cool Slate) | `oklch(0.11 0.02 255)` (Midnight Dark) | App canvas background |
| `--card` / `--popover` | `oklch(1 0 0)` (Pure White) | `oklch(0.18 0.025 255)` (Deep Slate) | Cards, panels, modals, popovers |
| `--foreground` | `oklch(0.18 0.03 250)` | `oklch(0.96 0.008 250)` | Primary text |
| `--primary` | `oklch(0.48 0.19 255)` (Deep Royal Blue) | `oklch(0.65 0.17 250)` (Bright Electric Blue) | Active buttons, links, brand accents |
| `--primary-glow` | `oklch(0.62 0.17 250)` | `oklch(0.72 0.15 245)` | Gradients (`from-primary to-primary-glow`) |
| `--success` | `oklch(0.62 0.16 155)` (Emerald) | `oklch(0.70 0.16 155)` | `Quick Win`, `Awarded`, `Active`, positive deltas |
| `--warning` | `oklch(0.75 0.16 75)` (Amber) | `oklch(0.80 0.16 75)` | `Watchlist`, `Pending`, count badges |
| `--destructive` | `oklch(0.58 0.21 25)` (Rose/Red) | `oklch(0.65 0.20 25)` | `Do Not Pitch`, `Critical Risk`, delete actions |
| `--info` | `oklch(0.58 0.16 250)` (Sky Blue) | `oklch(0.70 0.16 250)` | `Policy Tailwind`, informational pills |
| `--sidebar` | `oklch(1 0 0)` (Pure White) | `oklch(0.14 0.02 255)` | Left sidebar surface |
| `--sidebar-accent` | `oklch(0.965 0.005 250)` | `oklch(0.18 0.03 255)` | Hover / active parent menu highlight |
| `--border` | `oklch(0.92 0.008 250)` | `oklch(1 0 0 / 8%)` | Hairline borders |
| `--radius` | `0.75rem` (buttons `0.55rem`) | `0.75rem` | Cards `rounded-lg`/`rounded-xl`, inputs `rounded-xl` |

**KPI Card Tints (from `StatCards.tsx` & `DailyQuickStats.tsx`):**
- Six semantic tints: `primary` (Blue), `success` (Emerald), `warning` (Amber), `info` (Sky), `violet` (`oklch(0.6 0.19 300)`), `rose` (`oklch(0.6 0.19 15)`).
- Each KPI card uses subtle `ring-1`, tinted background (`oklch(0.99 0.005 ...)` in light / `oklch(0.16 0.015 ...)` in dark), `size-7 rounded-lg` icon badge, and a subtle `h-9 opacity-40` Recharts sparkline along the bottom edge.

### 3.2 Typography & Font Scale

- **Font Stack:** `"Inter", "Noto Sans Bengali", ui-sans-serif, system-ui, sans-serif` (adding `Noto Sans Bengali` alongside CRIPTON's `Inter` so Bangla ministry/project titles render crisply without ugly system fallback!).
- **Root Scale:** `html { font-size: 14px; }`, `font-feature-settings: "cv02", "cv03", "cv04", "cv11"`, `letter-spacing: -0.015em` on `h1–h5`.

| Element | Class / Size | Weight |
| :--- | :--- | :--- |
| Page Title (`h1`) & KPI Values | `text-xl` (`~18–20px`) | `font-extrabold tracking-tight` |
| Topbar Greeting | `text-sm` (`14px`) | `font-bold tracking-tight` |
| Card Titles & Sidebar Brand | `text-[13px]` | `font-bold` / `font-extrabold` |
| Level-1 Sidebar Menu & Table Search | `text-[12px]` / `text-xs` | `font-semibold` |
| Level-2/3 Sidebar Submenus & Dense Table Cells | `text-[11px]` | `font-medium` / `font-semibold` |
| Table Headers (`th`), Form Labels, Breadcrumbs | `text-[10px]` `uppercase tracking-wider` / `tracking-widest` | `font-bold` / `font-extrabold` |
| Micro Badges, KPI Labels, Sidebar Section Headers | `text-[9px]` / `text-[8.5px]` | `font-bold` / `font-black` |

### 3.3 Sidebar, Topbar & Layout Shell Anatomy

1. **Left Sidebar (`BaseSidebar` pattern):**
   - Dimensions: `w-64 h-screen sticky top-0 shrink-0 bg-sidebar border-r border-sidebar-border` (collapses to slide-over drawer on mobile `< lg`).
   - **3D Flip Brand Header (`px-5 py-4`):** Rounded gradient logo badge (`size-8.5 rounded-xl bg-gradient-to-br from-primary to-primary-glow`) showing **`E`** (e-Gov) that 3D-rotates `180deg` on hover to `<ArrowLeft />` linking to the Module Switcher (`/modules`), paired with title **`CRIPTON`** + **`e-Gov`** (`text-amber-500 font-black`).
   - **Collapsible Multi-Level Accordion:** Supports Level-1, Level-2 (`pl-3.5 bg-sidebar-accent/25 rounded-xl`), and Level-3 (`pl-6` with `w-1.5 h-1.5` indicator dot), active pulsing dot (`animate-pulse`), amber count pills (`bg-amber-500/10 text-amber-600 border-amber-500/20`), and `sessionStorage` scroll & open-menu state retention.
   - **Footer Bar:** Settings, Support/Guide, and Sign Out button.
2. **Sticky Glassmorphic Topbar (`h-14`):**
   - Left: Dynamic greeting (`Good morning, <User> 👋`) + concise contextual subtitle.
   - Right:
     - **Global `⌘K` / `Ctrl+K` Command Search** (`w-76 focus:w-88 rounded-full`) searching across **Menus, Ministries, Agencies, ADP Project Codes (`224310500`), Focal Contacts, and PSL Staff** with arrow-key + Enter navigation.
     - **Bilingual Display Toggle (`EN` | `বাং` | `Dual`)** — unique e-Gov productivity toggle right in the header!
     - **Module Launcher Waffle** (switches cleanly to HRIS / Org Master / Finance / e-Gov).
     - **Light/Dark Mode Toggle**, **Follow-Up & Risk Alert Bell** (unread badge + popover), and **User Profile Dropdown**.
3. **Cards, Filters & Power Data Grids:**
   - Every major card has the signature CRIPTON `h-1` (`3px`) top gradient accent line on hover.
   - **Collapsible `Advanced Search Filters` Panel:** Active filter count badge, `Clear All Filters` link, responsive 4-column grid using keyboard-navigable `SearchableSelect` dropdowns.
   - **Data Grid Toolbar:** `Excel`, `Print`, `PDF` buttons on the left; live search, `Quick Edit Mode` toggle, and `Columns` visibility/ordering template modal on the right.
   - **Sticky Left Columns:** Checkbox + compact `size-6` tinted icon actions (`Eye`, `Edit3`, `Phone`, `AlertTriangle`) + Code/ID + Agency/Project Name stay pinned while scrolling wide tables horizontally.
   - **Split-View Slide-Over / Right Sticky Panel (`xl:w-[35%]`):** Selecting rows or clicking a record opens quick bulk actions or an instant 360° preview without losing table scroll position.

---

## 4. Information Architecture, Navigation & Screen Specifications

### 4.1 Sidebar Navigation Tree

```text
CRIPTON • e-GOV
├── Dashboard
│   ├── Executive Overview (/)
│   └── Intelligence Analytics (/analytics)
├── Ministries & Agencies
│   ├── Ministry & Agency Directory (/agencies)
│   ├── Digital Landscape Matrix (/intelligence)        [Sheet 4]
│   └── Govt. Software & Portals (/software-catalog)
├── Projects & Pipeline
│   ├── Mother Projects (ADP / DPP) (/mother-projects)   [Sheet 2]
│   ├── Software Opportunities (/opportunities)          [Kanban + Grid]
│   └── e-GP & Tenders Tracker (/tenders)
├── Stakeholders & Team
│   ├── Focal Officers & Contacts (/contacts)            [Sheet 3]
│   └── PSL Team & Workload (/team)                      [Sheet 1]
├── Engagements & Follow-Ups
│   ├── Activity & Call Log (/activities)
│   └── Upcoming Reminders (/reminders)
├── Data Hub
│   ├── Smart Excel Importer (/import)
│   └── Executive Dossiers & Exports (/exports)
└── Administration
    ├── Master Lookups & Bilingual Config (/settings)
    └── Users, Roles & Audit Logs (/admin)
```

### 4.2 Core Screens & User Flows

1. **Executive Command Dashboard (`/`):**
   - **Row 1 (6 KPI Sparkline Cards):** Total Tracked Agencies (`25+`), Active Software Opportunities, Total Mother Project Pool (`৳ Lakh`), Software Component Value (`৳ Lakh`), Quick-Win / High-Priority Pitches, Overdue Follow-ups.
   - **Row 2 (3 Charts):** Pipeline Funnel by Stage (Bar), Ministry/Sector Budget Share (Donut), Agency Pitch Readiness Mix (`Quick Win` vs `Revenue Only` vs `Watchlist` vs `Do Not Pitch`).
   - **Row 3 (Action Panels):** *My Follow-Ups Today* + *Top High-Value Opportunities* + *Recent Intelligence Updates & Risk Alerts*.
2. **Agency 360° Dossier (`/agencies/:id`):**
   - Header displays English + Bangla name, Parent Ministry, `myGov` live service count badge, and a **prominent Pitch Guardrail Banner** (e.g., Red Warning on BTV: *"Do NOT pitch basic live-streaming apps — already awarded May-June 2026"* or Amber Warning on BFDC: *"Cash crunch — pitch revenue-generating systems or urgent Entry Pass only"*).
   - **5 Clean Tabs:** `Overview & Service Area` · `Existing Tech & Software Gaps` · `Focal Contacts` · `Mother Projects (ADP/DPP)` · `Software Opportunities & Activity Log`.
3. **Digital Landscape & Intelligence Matrix (`/intelligence` — Sheet 4 Supercharged):**
   - Fast filter chips at the top: `Uses Google Forms / Drive (Quick Win)`, `Static PDF Only`, `0 myGov Services`, `Active 2026 Budget / DPP`, `Restricted / Watchlist`, `Do Not Pitch`.
   - Structured tag chips for Existing Solutions (`D-Nothi`, `iBAS++`, `e-GP`, `GPMS`, `myGov`, `Google Forms`, `Google Drive`, `Custom ERP`).
   - Clicking **"+ Convert to Opportunity"** pre-fills an Opportunity linked to that Agency, its Procuring Office, and its Reality-Check notes in 1 click.
4. **Mother Projects (ADP / DPP) & Software Opportunities (`/mother-projects` & `/opportunities`):**
   - Displays Mother Project Code (`224310500`), Revision badge (`১ম সংশোধিত`), **GoB + PA = Total Cost**, Software Allocation (`Lakh`), and calculated Software %.
   - Dual view on `/opportunities`: **Kanban Pipeline Board** (drag cards across `Identified` → `Qualified` → `Contacted` → `Proposal Sent` → `Tender / e-GP` → `Negotiation` → `Awarded` / `On Hold`) and **CRIPTON Grid View** with inline Stage, Budget, and Owner editing.
5. **Focal Officers & PSL Team Directory (`/contacts` & `/team`):**
   - `/contacts`: Click-to-call mobile/landline, email copy, clickable `*.portal.gov.bd` link, Additional Charges tags, and agency badge.
   - `/team`: Displays PSL employees imported from Sheet 1 (with clean Department/Section filters like `e-Governance`, `Business Development`, `Business Innovation`, `Core Development`, `Implementation & BA`), showing active opportunity workload per person. Sensitive HR fields (salary, bank account, NID, parents' names) are hidden by default and restricted to `ADMIN`/`HR_VIEWER` roles.

---

## 5. Full-Stack System Architecture (Next.js + Express + PostgreSQL)

### 5.1 Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["Next.js 15 App Router (Frontend)"]
        UI["CRIPTON UI System<br/>Tailwind v4 + Radix UI + Recharts"]
        Query["TanStack Query v5<br/>Cache & Optimistic Inline Edits"]
        XLSX["Client Preview & Export<br/>SheetJS + Printable Dossiers"]
    end

    subgraph API["Express.js REST API (Backend)"]
        Auth["Auth & RBAC Middleware<br/>JWT HttpOnly Cookies + Role Guard"]
        Valid["Zod Schema Validation<br/>Shared DTO Contracts"]
        Controllers["Domain Controllers<br/>Agencies, Projects, Pipeline, Team"]
        ImportSvc["Smart Excel ETL Service<br/>Dirty-Data Sanitizer & Diff Engine"]
        Audit["Audit Middleware<br/>Before/After JSONB Snapshots"]
    end

    subgraph DB["PostgreSQL 16"]
        Tables[("Normalized Relational Schema<br/>NUMERIC(14,2) + ENUMs")]
        Search["pg_trgm + GIN Indexes<br/>EN & বাংলা Bilingual Search"]
    end

    UI --> Query
    XLSX --> Query
    Query -- "HTTPS JSON / Cookies" --> Auth
    Auth --> Valid --> Controllers
    Valid --> ImportSvc
    Controllers --> Audit --> Tables
    ImportSvc --> Audit
    Tables --- Search
```

### 5.2 Monorepo Project Structure

Using a clean workspace layout (`pnpm workspaces` or `npm workspaces`) keeps TypeScript types and Zod validation rules 100% shared between Next.js and Express:

```text
e-Gov_management_system/
├── apps/
│   ├── web/                          # Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
│   │   ├── src/
│   │   │   ├── app/                  # Route groups: (auth)/login, (dashboard)/agencies, etc.
│   │   │   ├── components/
│   │   │   │   ├── layout/           # BaseSidebar, Topbar, ModuleLauncher, BilingualToggle
│   │   │   │   ├── dashboard/        # StatCards, Charts, FollowUpPanel, PitchAlertBanner
│   │   │   │   ├── tables/           # CriptonDataGrid, ColumnConfigModal, FilterDrawer
│   │   │   │   └── ui/               # Radix primitives (Button, Dialog, SearchableSelect, Badge)
│   │   │   ├── hooks/                # useOpportunities, useAgencies, useColumnPreferences
│   │   │   ├── lib/                  # apiClient (fetch wrapper), formatters, i18n helper
│   │   │   └── styles/globals.css    # Exact CRIPTON OKLCH tokens & typography rules
│   │   └── package.json
│   └── api/                          # Express.js + TypeScript Backend
│       ├── src/
│       │   ├── config/               # env validation (Zod), db pool, logger (pino)
│       │   ├── middleware/           # authenticate, authorize(role), validate, errorHandler, audit
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── agencies/         # Ministries, Agencies, Intelligence, Software Tags
│       │   │   ├── contacts/
│       │   │   ├── mother-projects/
│       │   │   ├── opportunities/
│       │   │   ├── activities/
│       │   │   ├── team/             # Internal PSL employees & workload
│       │   │   ├── imports/          # Excel/CSV parser, sanitizer, preview & commit
│       │   │   └── dashboard/
│       │   ├── prisma/               # schema.prisma + migrations + seed.ts
│       │   └── server.ts
│       └── package.json
└── packages/
    └── shared/                       # Shared Zod DTOs, Enums, Status constants, Cleaning utils
```

### 5.3 Key Architectural Decisions

- **ORM & Migrations:** **Prisma ORM** (with raw SQL extensions enabled for `pg_trgm` bilingual search) — gives strict compile-time TypeScript types, safe migrations, and transactional Excel batch imports (`prisma.$transaction`).
- **Authentication & Security:** `POST /api/v1/auth/login` issues short-lived **JWT Access Token** (`15m`) + rotating **Refresh Token** (`7d`) stored in **`HttpOnly`, `SameSite=Lax`, `Secure` cookies** (never `localStorage` tokens), passwords hashed with `argon2id`, plus `helmet`, CORS allowlist, and `express-rate-limit`.
- **RBAC (Role-Based Access Control):**
  - `SUPER_ADMIN`: Full access, user/role management, bulk delete, HRIS sensitive fields.
  - `EGOV_MANAGER`: Full CRUD on agencies, intelligence, projects, opportunities, team assignments, Excel imports.
  - `BD_EXECUTIVE`: Create/edit contacts, opportunities, activities; view intelligence; cannot delete agencies or view HR salary fields.
  - `ANALYST`: Edit intelligence/tech stack & mother projects; read-only pipeline.
  - `EXECUTIVE_VIEWER`: Read-only access to dashboards, dossiers, and PDF exports (ideal for MD / Management).
- **Monetary Precision:** All budgets (`total_cost_lakh`, `gob_cost_lakh`, `pa_cost_lakh`, `software_component_lakh`, `estimated_budget_lakh`) stored as `DECIMAL(14, 2)` in PostgreSQL—zero floating-point rounding errors.
- **Bilingual Search Strategy:** Store `name_en` and `name_bn` side by side with `pg_trgm` GIN indexes so searching `"Fisheries"`, `"মৎস্য"`, or `"DoF"` returns instant results even with minor spelling variations.

---

## 6. PostgreSQL Database Design & ERD

### 6.1 Entity Relationship Diagram

```mermaid
erDiagram
    MINISTRIES ||--o{ AGENCIES : oversees
    AGENCIES ||--o| AGENCIES : "parent_agency (optional)"
    AGENCIES ||--o| AGENCY_INTELLIGENCE : "has 2026 profile"
    AGENCIES ||--o{ AGENCY_SOLUTIONS : uses
    SOFTWARE_CATALOG ||--o{ AGENCY_SOLUTIONS : tagged_in
    AGENCIES ||--o{ AGENCY_CONTACTS : employs
    AGENCIES ||--o{ MOTHER_PROJECTS : implements
    MOTHER_PROJECTS ||--o{ OPPORTUNITIES : spawns
    AGENCIES ||--o{ OPPORTUNITIES : targets
    AGENCY_CONTACTS ||--o{ OPPORTUNITIES : primary_contact
    INTERNAL_EMPLOYEES ||--o{ OPPORTUNITIES : owns
    OPPORTUNITIES ||--o{ OPPORTUNITY_TEAM : staffed_by
    INTERNAL_EMPLOYEES ||--o{ OPPORTUNITY_TEAM : assigned_to
    OPPORTUNITIES ||--o{ ACTIVITIES : tracks
    AGENCIES ||--o{ ACTIVITIES : logs
    USERS ||--o| INTERNAL_EMPLOYEES : linked_profile
    USERS ||--o{ AUDIT_LOGS : performs
    USERS ||--o{ IMPORT_BATCHES : uploads
```

### 6.2 Core Tables & Normalized Column Mapping

#### 1. `ministries` (Normalized from Sheets 2 & 3)
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | PK, default `gen_random_uuid()` |
| `name_en` | `VARCHAR(255)` | NOT NULL, UNIQUE (e.g., `Ministry of Information and Broadcasting`) |
| `name_bn` | `VARCHAR(255)` | Nullable (e.g., `তথ্য ও সম্প্রচার মন্ত্রণালয়`) |
| `short_code` | `VARCHAR(30)` | UNIQUE (e.g., `MOIB`, `MOFL`, `MOA`, `MEWOE`) |
| `division_name_en` | `VARCHAR(255)` | Optional sub-division (e.g., `Local Government Division`) |
| `fy_budget_crore` | `DECIMAL(14,2)` | Optional annual ministry budget (e.g., `1110.00` for MoIB FY26-27) |
| `portal_url` | `TEXT` | e.g., `https://moi.gov.bd` |
| `is_active` | `BOOLEAN` | Default `true` |

#### 2. `agencies` (Normalized from Sheets 2, 3 & 4)
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | PK |
| `ministry_id` | `UUID` | FK → `ministries.id` (nullable for autonomous/private like `SAIC Group`) |
| `parent_agency_id` | `UUID` | Self-FK → `agencies.id` (for sub-wings) |
| `name_en` | `VARCHAR(255)` | NOT NULL (e.g., `Department of Fisheries`) |
| `name_bn` | `VARCHAR(255)` | Nullable (e.g., `মৎস্য অধিদপ্তর`) |
| `short_code` | `VARCHAR(30)` | e.g., `DoF`, `DLS`, `BTV`, `BFDC`, `DFP`, `PIB` |
| `entity_type` | `ENUM` | `MINISTRY_HQ`, `DIRECTORATE`, `CORPORATION`, `COMMISSION`, `TRUST`, `INSTITUTE`, `AUTONOMOUS`, `PRIVATE` |
| `portal_url` | `TEXT` | e.g., `https://dfp.gov.bd` |
| `headquarters_address` | `TEXT` | e.g., `Totthya Bhaban, Ramna, Dhaka` |
| `mygov_service_count` | `INTEGER` | Default `0` (e.g., `14` for PID, `7` for BTV, `0` for BFCB) |
| `target_procuring_office` | `TEXT` | From Sheet 4 (e.g., `Office of the Senior System Analyst, BTV Bhaban`) |
| `deleted_at` | `TIMESTAMPTZ` | Soft delete |

#### 3. `software_catalog` & `agency_existing_solutions` (Fixes Empty `Existing Software` in Sheet 4)
- **`software_catalog`**: `id`, `name` (`D-Nothi`, `iBAS++`, `e-GP`, `GPMS`, `myGov`, `Google Forms`, `Google Drive`, `Static PDF`, `Muktopaath`, `Custom ERP`, `Legacy Portal`, `Native Mobile App`), `category` (`GOV_STANDARD`, `SHADOW_IT_GAP`, `LEGACY_PORTAL`, `CUSTOM_ERP`, `MOBILE_APP`), `vendor_name` (e.g., `a2i`, `Dnet`, `Jaaz Multimedia`, `Internal`), `is_modernization_signal` (`BOOLEAN` — `true` for Google Forms/Drive/Static PDF).
- **`agency_existing_solutions`**: `id`, `agency_id` (FK), `software_id` (FK), `solution_url`, `status` (`ACTIVE`, `PARTIAL`, `DEPRECATED`, `TENDER_AWARDED`), `notes` (e.g., `plain http://`, `584+ newspapers manual`). Unique `(agency_id, software_id)`.

#### 4. `agency_intelligence` (Sheet 4 — Digital Landscape & 2026 Reality Check)
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | PK |
| `agency_id` | `UUID` | UNIQUE FK → `agencies.id` |
| `service_area` | `TEXT` | Core public/internal mandate |
| `existing_solution_summary` | `TEXT` | Clean summary of portals, apps, active tenders/DPPs |
| `reality_check_notes` | `TEXT` | Full analyst brief from Sheet 4 |
| `pitch_stance` | `ENUM` | `QUICK_WIN`, `HIGH_OPPORTUNITY`, `POLICY_TAILWIND`, `REVENUE_ONLY`, `WATCHLIST`, `DO_NOT_PITCH`, `NEUTRAL` |
| `risk_level` | `ENUM` | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `pitch_do` | `TEXT` | Actionable recommendation (e.g., *"Pitch Airtime Ad Billing ERP & MAM"*) |
| `pitch_dont` | `TEXT` | Guardrail warning (e.g., *"Do NOT pitch basic live-streaming apps"*) |
| `verified_year` | `SMALLINT` | Default `2026` |
| `updated_by_user_id` | `UUID` | FK → `users.id` |

#### 5. `agency_contacts` (Normalized from Sheet 3)
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | PK |
| `agency_id` | `UUID` | FK → `agencies.id` |
| `full_name` | `VARCHAR(200)` | e.g., `Mojahidul Islam` (nullable if only unit/wing desk exists) |
| `designation` | `VARCHAR(200)` | e.g., `Assistant Manager (IT)` |
| `additional_charges` | `VARCHAR(255)` | e.g., `Assistant Manager (General Services)` |
| `sub_unit_or_room` | `VARCHAR(255)` | e.g., `TARAPS: Room 621, 1st Building (5th Floor)` |
| `office_address` | `TEXT` | Full parsed address |
| `mobile` | `VARCHAR(30)` | Normalized E.164/BD format (`01955384162`) |
| `landline` | `VARCHAR(50)` | e.g., `+8802223314883` |
| `email` | `VARCHAR(180)` | e.g., `pd.taraps@gmail.com` |
| `profile_url` | `TEXT` | Official govt profile URL (`https://bscl.portal.gov.bd/...`) |
| `is_primary_focal` | `BOOLEAN` | Default `false` |

#### 6. `mother_projects` (Normalized from Sheet 2 — ADP / DPP Projects)
| Column | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `id` | `UUID` | PK |
| `agency_id` | `UUID` | FK → `agencies.id` |
| `adp_project_code` | `VARCHAR(40)` | UNIQUE nullable (e.g., `224310500`, `224329800`) |
| `title_bn` | `TEXT` | Official Bangla DPP title |
| `title_en` | `TEXT` | Optional English translation |
| `revision_label` | `VARCHAR(80)` | Parsed revision (e.g., `১ম সংশোধিত`, `২য় সংশোধিত`) |
| `total_cost_lakh` | `DECIMAL(14,2)` | e.g., `11827.50` |
| `gob_cost_lakh` | `DECIMAL(14,2)` | GoB share (e.g., `1340.00`) |
| `pa_cost_lakh` | `DECIMAL(14,2)` | Project Aid share (e.g., `9825.00`) |
| `software_allocation_lakh` | `DECIMAL(14,2)` | Extracted software cost (e.g., `110.00`) |
| `fiscal_year` | `VARCHAR(20)` | e.g., `2026-27` |
| `status` | `ENUM` | `PROPOSED_DPP`, `APPROVED`, `ONGOING`, `REVISED`, `COMPLETED` |

#### 7. `opportunities` & `opportunity_team` (Software Pipeline & Tenders)
- **`opportunities`**:
  - `id` (`UUID` PK), `opportunity_code` (`OPP-2026-0001` auto-generated), `title_en`, `title_bn`
  - `agency_id` (FK → `agencies.id`), `mother_project_id` (nullable FK → `mother_projects.id`), `primary_contact_id` (nullable FK → `agency_contacts.id`)
  - `owner_employee_id` (FK → `internal_employees.id`)
  - `stage` (`ENUM`: `IDENTIFIED`, `QUALIFIED`, `CONTACTED`, `DEMO_PRESENTED`, `PROPOSAL_SENT`, `TENDER_EGP`, `NEGOTIATION`, `AWARDED`, `ON_HOLD`, `DROPPED`)
  - `opportunity_type` (`ENUM`: `DPP_SOFTWARE`, `E_GP_TENDER`, `MYGOV_DIGITIZATION`, `CUSTOM_ERP`, `AI_ARCHIVE_MONITORING`, `OTHER`)
  - `estimated_budget_lakh` (`DECIMAL(14,2)`), `probability_pct` (`SMALLINT` 0–100), `priority` (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)
  - `egp_tender_id` (`VARCHAR(60)`), `submission_deadline` (`DATE`), `pitch_angle` (`TEXT`), `notes` (`TEXT`)
- **`opportunity_team`**: `opportunity_id` + `employee_id` + `assignment_role` (`ACCOUNT_OWNER`, `BA_LEAD`, `TECH_LEAD`, `PM`, `SQA`, `PROPOSAL_WRITER`).

#### 8. `internal_employees` (Normalized from Sheet 1 — 63 PSL Staff)
| Group | Columns |
| :--- | :--- |
| **Core Identity** | `id` (`UUID`), `employee_code` (`VARCHAR(30)` UNIQUE, e.g. `2023043910`), `name_en`, `name_bn`, `email`, `office_mobile`, `personal_mobile`, `emergency_contact`, `ip_phone` |
| **Org Hierarchy** | `employee_type` (`Office Executive`, `Office Staff`, `Worker`), `department_en`, `department_bn`, `section_en`, `section_bn`, `unit_code` (`PSL`), `designation_group`, `job_title_en`, `job_title_bn`, `grade`, `duty_shift`, `shift_start_date` |
| **Work Status** | `working_status` (`WORKING`, `ON_LEAVE`, `RESIGNED`, `TERMINATED`), `employment_status` (`PROBATION`, `PERMANENT`, `CONTRACT`), `joining_date`, `confirmation_date`, `default_holiday` |
| **HR/Personal (Restricted)** | `personal_details_json` or split sensitive table `employee_hr_private` (`nid`, `birth_reg_no`, `father_name_en/bn`, `mother_name_en/bn`, `spouse_name_en/bn`, `religion`, `marital_status`, `dob`, `gender`, `blood_group`, `present_address_en/bn`, `permanent_address_en/bn`, `nominee_name`, `nominee_relation`, `basic_salary`, `current_salary`, `bank_name`, `account_no`, `account_status`, `ot_status`, `ot_rate`) — *splitting private HR/payroll fields into `employee_hr_private` protects salary & NID from regular BD users!* |

#### 9. `activities`, `import_batches`, `user_table_preferences`, `audit_logs`
- **`activities`**: `id`, `agency_id`, `opportunity_id` (nullable), `contact_id` (nullable), `employee_id`, `activity_type` (`CALL`, `MEETING`, `DEMO`, `PROPOSAL_SUBMISSION`, `TENDER_PREBID`, `EMAIL`, `NOTE`), `summary`, `outcome`, `next_follow_up_at`, `is_completed`.
- **`import_batches`**: `id`, `source_type` (`TEAM_EXCEL`, `MOTHER_PROJECTS_EXCEL`, `CONTACTS_EXCEL`, `AGENCY_INTELLIGENCE_EXCEL`), `file_name`, `uploaded_by`, `total_rows`, `inserted_count`, `updated_count`, `warnings_json`, `status`, `created_at`.
- **`user_table_preferences`**: `id`, `user_id`, `table_key` (`opportunities`, `agencies`, `team`, etc.), `template_name`, `is_active`, `visible_columns` (`JSONB`), `column_order` (`JSONB`).
- **`audit_logs`**: `id`, `actor_user_id`, `entity_type`, `entity_id`, `action` (`CREATE`, `UPDATE`, `DELETE`, `STAGE_CHANGE`, `IMPORT`), `before_data` (`JSONB`), `after_data` (`JSONB`), `created_at`.

---

## 7. Express.js REST API Specification

**Base URL:** `/api/v1` · **Standard Response Envelope:**
```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 25, "total": 63, "totalPages": 3 },
  "error": null
}
```

### 7.1 Endpoint Catalog

| Module | Method & Route | Purpose |
| :--- | :--- | :--- |
| **Auth** | `POST /auth/login` | Authenticate & set HttpOnly JWT cookies |
| | `POST /auth/refresh` / `POST /auth/logout` | Refresh session or revoke token |
| | `GET /auth/me` | Current user profile, role & permissions |
| **Dashboard** | `GET /dashboard/summary` | KPI totals (agencies, mother project pool, software value, quick wins, overdue follow-ups) |
| | `GET /dashboard/charts` | Pipeline by stage, budget split (GoB vs PA), pitch-stance mix, ministry distribution |
| | `GET /dashboard/alerts` | Today's reminders + critical pitch warnings |
| **Ministries & Agencies** | `GET /ministries` / `POST /ministries` | List/create Ministries with agency & budget rollups |
| | `GET /agencies` / `POST /agencies` | Paginated search (`?q=&ministryId=&pitchStance=&hasSoftware=&mygovZero=true`) |
| | `GET /agencies/:id/360` | Unified Agency Dossier (Info + Intelligence + Software + Contacts + Mother Projects + Opportunities + Activities) |
| | `PUT /agencies/:id/intelligence` | Update Sheet 4 Reality Check, `pitch_stance`, `pitch_do`, `pitch_dont` |
| | `PUT /agencies/:id/solutions` | Sync `software_catalog` tags (`D-Nothi`, `iBAS++`, `Google Forms`, etc.) |
| **Mother Projects** | `GET /mother-projects` / `POST /mother-projects` | Filter by `adpCode`, `ministryId`, `agencyId`, `fiscalYear` |
| | `PATCH /mother-projects/:id` | Update GoB/PA/Software allocations (auto-validates `GoB + PA <= Total`) |
| **Opportunities** | `GET /opportunities` / `POST /opportunities` | Filter by `stage`, `ownerId`, `ministryId`, `priority`, `pitchStance` |
| | `PATCH /opportunities/:id` | Quick inline update (budget, stage, probability, deadline) |
| | `PATCH /opportunities/:id/stage` | Kanban drag-and-drop stage move + audit log |
| | `PUT /opportunities/:id/team` | Assign/update PSL team members & roles |
| **Contacts** | `GET /contacts` / `POST /contacts` / `PATCH /contacts/:id` | CRUD focal officers + search by phone/email/agency |
| **Internal Team** | `GET /team` / `POST /team` / `PATCH /team/:id` | PSL team directory + active opportunity workload counts (hides private HR fields unless `SUPER_ADMIN`) |
| **Activities** | `GET /activities` / `POST /activities` / `PATCH /activities/:id/complete` | Log calls/meetings/demos and mark follow-ups done |
| **Smart Import / Export** | `POST /imports/preview` | Upload `.xlsx`/`.csv`, auto-detect sheet type, run data cleaner & return diff preview |
| | `POST /imports/commit` | Transactional upsert into PostgreSQL + create `import_batch` audit record |
| | `GET /exports/:resource` | Stream formatted `.xlsx` or `.csv` respecting current UI filters & columns |
| **Preferences & Audit** | `GET /preferences/columns/:tableKey` / `POST /preferences/columns` | Save/load CRIPTON-style column visibility & order templates |
| | `GET /audit-logs` | Filterable audit trail by entity or user |

### 7.2 Example Smart Import Preview Response (`POST /api/v1/imports/preview`)

```json
{
  "success": true,
  "data": {
    "detectedSheetType": "MOTHER_PROJECTS_EXCEL",
    "summary": { "totalRows": 11, "valid": 8, "autoCleaned": 5, "needsReview": 3 },
    "autoCleanedExamples": [
      { "row": 1, "field": "adp_project_code", "raw": "Project code: 224310500", "cleaned": "224310500" },
      { "row": 1, "field": "gob_cost_lakh", "raw": "GoB 11,827.5; PA 0", "cleaned": 11827.5 },
      { "row": 7, "field": "software_project_name", "raw": "Pesion Management", "suggestion": "Pension Management" }
    ],
    "reviewFlags": [
      { "row": 4, "issue": "Missing Implementing Agency for 'ব্ল্যাক বেঙ্গল ছাগল...'", "suggestedAgency": "Department of Livestock Services (DLS)" },
      { "row": 7, "issue": "'Parjatan Corporation' placed in Ministry column", "suggestedAction": "Map as Agency under Ministry of Civil Aviation and Tourism" }
    ]
  }
}
```

---

## 8. User-Friendliness & 30-Second Excel Migration Strategy

To ensure your team actually loves using the system every day instead of slipping back to Excel:

1. **Zero-Friction Excel Migration (Smart Auto-Parser):**
   - Automatically recognizes all 4 of your existing Excel formats on upload.
   - **Auto-Sanitization Rules Built-In:**
     - Converts `0000-01-01` invalid Excel dates → `NULL` (with warning badge).
     - Prepends leading `0` to 10-digit BD mobile numbers (`1713060063` → `01713060063`).
     - Normalizes case & synonyms (`single` / `unmarried` → `Unmarried`; `Probation` / `probation` → `Probation`; `Dutch Bangla Bank Limited` / `Dutch-Bangla Bank Ltd.` → canonical bank name).
     - Extracts `Project code: \d+`, `Total project cost`, `GoB`, `PA`, and `Software cost` automatically from Sheet 2 text descriptions via regex parser.
     - Automatically tags Sheet 4 `Existing Software` (`D-Nothi`, `iBAS++`, `e-GP`, `GPMS`, `myGov`, `Google Forms`, `Google Drive`, `Static PDF`) from the `Existing Solution` bullet list!
2. **Spreadsheet-Speed Inline Editing:**
   - Users can double-click `Current Stage`, `Estimated Budget (Lakh)`, `Priority`, or `Assigned Owner` right inside the table row—no mandatory page navigation for quick updates.
3. **Contextual Pitch Safety Banners:**
   - Whenever anyone selects an agency (in Dossier, Opportunity Form, or Quick Preview), the UI automatically surfaces its `pitch_stance` banner (`Quick Win`, `Revenue-Only`, `Watchlist`, or `Do Not Pitch`) so mistakes are prevented before a call or proposal.
4. **Smart Cascading Auto-Fill:**
   - Pick `Implementing Agency` → system auto-fills `Ministry`, `Known Focal Officers`, `Target Procuring Office`, and `Active Mother Projects` in one second.
5. **1-Click "Back to Excel" & Printable Dossiers:**
   - Every table retains CRIPTON's `Excel | Print | PDF` export bar, plus a formatted **1-Page Ministry/Agency Pitch Brief (PDF)** for management meetings.

---

## 9. Phased Implementation Roadmap

| Phase | Focus Area | Key Deliverables |
| :--- | :--- | :--- |
| **Phase 1: Core Foundation & Migration** | Repo setup, DB, Auth, CRIPTON Shell, Excel Importer | • Monorepo (`apps/web`, `apps/api`, `packages/shared`)<br>• PostgreSQL schema + Prisma migrations + seed lookups<br>• Auth + RBAC + CRIPTON `BaseSidebar`, `Topbar`, `⌘K` search, Dark Mode<br>• Smart Excel Importer supporting all 4 sheets |
| **Phase 2: Intelligence & Master Registries** | Agencies, Contacts, Mother Projects, Team | • Ministries & Agencies Directory + Agency 360° Dossier<br>• Digital Landscape & Reality Check Matrix (Sheet 4 + Pitch Guardrails)<br>• Mother Projects (ADP/DPP) Tracker + Contact Book + PSL Team Directory |
| **Phase 3: Pipeline, Activities & Analytics** | Kanban, Inline Tables, Follow-ups, Dashboard | • Software Opportunities Kanban + Power Data Grid (column templates + inline edit)<br>• Activity Log, Follow-up Reminders & Topbar Notification Bell<br>• Executive Dashboard with live Recharts & Sparkline KPIs |
| **Phase 4: Polish & Production Readiness** | Exports, Bilingual QA, Hardening | • Formatted `.xlsx` & Printable PDF Agency Dossiers<br>• Full Bangla (`বাংলা`) + English dual-mode QA<br>• Audit log viewer, automated backups, API tests & deployment setup |

---

*Next Step: Confirm this plan (or request adjustments to modules, roles, or schema), and we can immediately scaffold Phase 1 (`apps/web`, `apps/api`, PostgreSQL Prisma schema, and CRIPTON UI shell) and import your 4 Excel datasets!*
