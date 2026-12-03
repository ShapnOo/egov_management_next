import type { ComponentType } from "react";
import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  Users,
  CalendarClock,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  Radar,
  Landmark,
  Briefcase,
} from "lucide-react";

export interface NavSubItem {
  label: string;
  href: string;
  count?: number;
  soon?: boolean;
}

export interface NavItem {
  label: string;
  href?: string;
  icon: ComponentType<{ className?: string }>;
  count?: number;
  subitems?: NavSubItem[];
}

export const egovNav: NavItem[] = [
  {
    label: "Executive Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Agency Scope Sheet (All Cols)",
    href: "/scope-sheet",
    icon: FileSpreadsheet,
  },
  {
    label: "Ministries & Agencies",
    icon: Landmark,
    count: 22,
    subitems: [
      { label: "Master Scope Sheet", href: "/scope-sheet" },
      { label: "Ministry & Agency Directory", href: "/agencies" },
      { label: "2026 Digital Landscape", href: "/intelligence" },
      { label: "Govt. Software Catalog", href: "/software-catalog" },
      { label: "Verified Sources & Portals", href: "/sources" },
    ],
  },
  {
    label: "Projects & Pipeline",
    icon: FolderKanban,
    count: 15,
    subitems: [
      { label: "Top Leads (Action Plan)", href: "/top-leads" },
      { label: "Mother Projects (ADP/DPP)", href: "/mother-projects" },
      { label: "Software Opportunities", href: "/opportunities" },
      { label: "e-GP & Tenders Tracker", href: "/tenders" },
    ],
  },
  {
    label: "Stakeholders & Team",
    icon: Users,
    subitems: [
      { label: "Focal Officers & Contacts", href: "/contacts" },
      { label: "PSL Team & Workload", href: "/team" },
    ],
  },
  {
    label: "Engagements & Follow-Ups",
    icon: CalendarClock,
    count: 3,
    subitems: [
      { label: "Activity & Call Log", href: "/activities" },
      { label: "Pitch Guardrails", href: "/intelligence" },
    ],
  },
  {
    label: "Data Hub",
    icon: FileSpreadsheet,
    subitems: [
      { label: "Smart Excel Importer", href: "/import" },
      { label: "Agency Pitch Dossiers", href: "/agencies" },
    ],
  },
  {
    label: "Administration",
    icon: ShieldCheck,
    subitems: [
      { label: "Master Lookups", href: "/settings" },
      { label: "Users, Roles & Audit", href: "/admin" },
    ],
  },
];

export const moduleShortcuts = [
  { name: "e-Gov Command", href: "/", icon: Landmark, color: "from-blue-500 to-indigo-600" },
  { name: "2026 Intelligence", href: "/intelligence", icon: Radar, color: "from-emerald-500 to-teal-600" },
  { name: "ADP / DPP Tracker", href: "/mother-projects", icon: Briefcase, color: "from-amber-500 to-orange-600" },
  { name: "Agencies", href: "/agencies", icon: Building2, color: "from-sky-500 to-blue-700" },
  { name: "Excel Importer", href: "/import", icon: FileSpreadsheet, color: "from-purple-500 to-fuchsia-600" },
  { name: "System Settings", href: "/settings", icon: Settings, color: "from-slate-500 to-gray-700" },
];
