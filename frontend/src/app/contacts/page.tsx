"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookUser,
  ChevronRight,
  Edit3,
  ExternalLink,
  FileDown,
  Mail,
  Phone,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";
import { QuickCopyButton } from "@/components/ui/QuickCopy";
import {
  ColumnDef,
  ColumnVisibilityMenu,
  useColumnVisibility,
} from "@/components/ui/ColumnVisibilityMenu";

const CONTACT_COLUMNS: ColumnDef[] = [
  { key: "officer", label: "Officer / Desk" },
  { key: "designation", label: "Designation & Charges" },
  { key: "agency", label: "Agency" },
  { key: "contact", label: "Phone / Email" },
  { key: "office", label: "Office / Room" },
  { key: "portal", label: "Portal" },
];

interface ContactRow {
  id: string;
  fullName?: string | null;
  designation?: string | null;
  additionalCharges?: string | null;
  subUnitOrRoom?: string | null;
  officeAddress?: string | null;
  mobile?: string | null;
  landline?: string | null;
  email?: string | null;
  profileUrl?: string | null;
  isPrimaryFocal: boolean;
  agency: {
    id: string;
    nameEn: string;
    shortCode?: string | null;
    ministry?: { nameEn: string; shortCode?: string | null } | null;
  };
}

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

export default function ContactsPage() {
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const { hiddenCols, toggle, reset, isVisible } = useColumnVisibility(
    "egov_cols_contacts",
    CONTACT_COLUMNS
  );
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [agencyId, setAgencyId] = useState("");
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [additionalCharges, setAdditionalCharges] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [officeAddress, setOfficeAddress] = useState("");
  const [profileUrl, setProfileUrl] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["contacts", q],
    queryFn: () =>
      apiFetch<{ contacts: ContactRow[] }>(
        `/contacts${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`,
      ),
    enabled: !!user,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-contacts"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const createContact = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch("/contacts", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      setIsAddOpen(false);
      setFullName("");
      setDesignation("");
      setAdditionalCharges("");
      setMobile("");
      setEmail("");
      setOfficeAddress("");
      setProfileUrl("");
    },
  });

  const contacts = data?.contacts || [];

  const exportCsv = () => {
    const header = ["Name", "Designation", "Agency", "Mobile", "Landline", "Email", "Address"];
    const rows = contacts.map((c) => [
      c.fullName || "",
      c.designation || "",
      c.agency.nameEn,
      c.mobile || "",
      c.landline || "",
      c.email || "",
      c.officeAddress || "",
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `focal_contacts_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-5 lg:p-6 space-y-4">
          <div className="bg-card rounded-lg border border-border/80 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-1.5">
                <Link href="/" className="hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="size-2.5" />
                <span>Stakeholders &amp; Team</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Focal Officers</span>
              </div>
              <div className="flex items-center gap-2.5">
                <BookUser className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Government Focal Officers &amp; Contacts
                </h1>
              </div>
            </div>

            <Link
              href="/contacts/new"
              className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="size-4" />
              Add Contact
            </Link>
          </div>

          <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
            <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
            <div className="p-4 border-b border-border/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 self-start">
                <ColumnVisibilityMenu
                  columns={CONTACT_COLUMNS}
                  hiddenCols={hiddenCols}
                  onToggle={toggle}
                  onReset={reset}
                />
                <button
                  type="button"
                  onClick={exportCsv}
                  className="h-8.5 px-3 rounded-lg border border-border/60 hover:bg-muted text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="size-3.5 text-emerald-500" />
                  <span>Excel / CSV</span>
                </button>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search officer, phone, agency..."
                  className="w-full h-8.5 pl-9 pr-3 rounded-lg bg-muted border border-border/40 focus:border-primary focus:bg-card outline-none text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border whitespace-nowrap">
                    <th className="px-3 py-3 text-center w-[74px] sticky left-0 z-10 bg-slate-100 dark:bg-slate-900 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)]">
                      SL / Edit
                    </th>
                    {isVisible("officer") && <th className="px-4 py-3">Officer / Desk</th>}
                    {isVisible("designation") && (
                      <th className="px-4 py-3">Designation &amp; Charges</th>
                    )}
                    {isVisible("agency") && <th className="px-4 py-3">Agency</th>}
                    {isVisible("contact") && <th className="px-4 py-3">Phone / Email</th>}
                    {isVisible("office") && <th className="px-4 py-3">Office / Room</th>}
                    {isVisible("portal") && <th className="px-4 py-3">Portal</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={1 + CONTACT_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        Loading contacts...
                      </td>
                    </tr>
                  )}
                  {!isLoading && contacts.length === 0 && (
                    <tr>
                      <td
                        colSpan={1 + CONTACT_COLUMNS.filter((c) => isVisible(c.key)).length}
                        className="px-4 py-10 text-center text-muted-foreground"
                      >
                        No contacts found.
                      </td>
                    </tr>
                  )}
                  {contacts.map((c, idx) => {
                    const rowBg =
                      idx % 2 === 0
                        ? "bg-white dark:bg-slate-950"
                        : "bg-slate-50 dark:bg-slate-900";
                    return (
                      <tr
                        key={c.id}
                        className={`group ${rowBg} hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                      >
                        <td
                          className={`px-3 py-3 text-center sticky left-0 z-10 border-r border-border shadow-[4px_0_12px_-4px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_12px_-4px_rgba(0,0,0,0.45)] ${rowBg} group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors`}
                        >
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="text-[11px] font-mono text-muted-foreground">
                              {idx + 1}
                            </span>
                            <Link
                              href={`/contacts/${c.id}/edit`}
                              title="Edit Contact"
                              className="size-6 rounded bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center justify-center transition-colors"
                            >
                              <Edit3 className="size-3" />
                            </Link>
                          </div>
                        </td>
                        {isVisible("officer") && (
                          <td className="px-4 py-3 font-bold text-foreground whitespace-nowrap">
                            {c.fullName || "Focal Desk"}
                            {c.isPrimaryFocal && (
                              <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 text-[9px] font-bold">
                                Primary
                              </span>
                            )}
                          </td>
                        )}
                        {isVisible("designation") && (
                          <td className="px-4 py-3">
                            <div className="font-semibold text-foreground">
                              {c.designation || "—"}
                            </div>
                            {c.additionalCharges && (
                              <div className="text-[10px] text-muted-foreground">
                                {c.additionalCharges}
                              </div>
                            )}
                          </td>
                        )}
                        {isVisible("agency") && (
                          <td className="px-4 py-3 whitespace-nowrap">
                            <Link
                              href={`/agencies/${c.agency.id}`}
                              className="font-bold text-primary hover:underline"
                            >
                              {c.agency.shortCode || c.agency.nameEn}
                            </Link>
                          </td>
                        )}
                        {isVisible("contact") && (
                          <td className="px-4 py-3 whitespace-nowrap space-y-0.5">
                            {(c.mobile || c.landline) && (
                              <div className="flex items-center gap-1">
                                <a
                                  href={`tel:${c.mobile || c.landline}`}
                                  className="flex items-center gap-1 font-semibold text-foreground hover:text-primary"
                                >
                                  <Phone className="size-3 text-emerald-500" />
                                  {c.mobile || c.landline}
                                </a>
                                <QuickCopyButton
                                  value={c.mobile || c.landline}
                                  label="Phone"
                                />
                              </div>
                            )}
                            {c.email && (
                              <div className="flex items-center gap-1">
                                <a
                                  href={`mailto:${c.email}`}
                                  className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary"
                                >
                                  <Mail className="size-3" />
                                  {c.email}
                                </a>
                                <QuickCopyButton value={c.email} label="Email" />
                              </div>
                            )}
                          </td>
                        )}
                        {isVisible("office") && (
                          <td className="px-4 py-3 text-[11px] text-muted-foreground max-w-[260px]">
                            {c.subUnitOrRoom || c.officeAddress || "—"}
                          </td>
                        )}
                        {isVisible("portal") && (
                          <td className="px-4 py-3">
                            {c.profileUrl ? (
                              <a
                                href={c.profileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 text-primary text-[10px] font-bold hover:bg-primary/20"
                              >
                                <span>Gov Profile</span>
                                <ExternalLink className="size-3" />
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Add Focal Officer / Contact</span>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createContact.mutate({
                  agencyId,
                  fullName: fullName || null,
                  designation: designation || null,
                  additionalCharges: additionalCharges || null,
                  mobile: mobile || null,
                  email: email || null,
                  officeAddress: officeAddress || null,
                  profileUrl: profileUrl || null,
                  isPrimaryFocal: true,
                });
              }}
              className="p-5 space-y-3"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Agency *
                </label>
                <select
                  required
                  value={agencyId}
                  onChange={(e) => setAgencyId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                >
                  <option value="">-- Select Agency --</option>
                  {(agencyData?.agencies || []).map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.shortCode ? `[${a.shortCode}] ` : ""}
                      {a.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Full Name
                  </label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Designation
                  </label>
                  <input
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Mobile
                  </label>
                  <input
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="017..."
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Office Address / Room
                </label>
                <input
                  value={officeAddress}
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Official Profile URL
                </label>
                <input
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="h-9 px-4 rounded-lg border border-border text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createContact.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                >
                  {createContact.isPending ? "Saving..." : "Save Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
