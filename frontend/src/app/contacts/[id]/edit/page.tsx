"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookUser, Save } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

interface ContactDetail {
  contact: {
    id: string;
    agencyId: string;
    fullName?: string | null;
    designation?: string | null;
    additionalCharges?: string | null;
    mobile?: string | null;
    landline?: string | null;
    email?: string | null;
    officeAddress?: string | null;
    profileUrl?: string | null;
  };
}

export default function EditContactPage() {
  const params = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [agencyId, setAgencyId] = useState("");
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [additionalCharges, setAdditionalCharges] = useState("");
  const [mobile, setMobile] = useState("");
  const [landline, setLandline] = useState("");
  const [email, setEmail] = useState("");
  const [officeAddress, setOfficeAddress] = useState("");
  const [profileUrl, setProfileUrl] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["contact-detail", params.id],
    queryFn: () => apiFetch<ContactDetail>(`/contacts/${params.id}`),
    enabled: !!user && !!params.id,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-contacts"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  useEffect(() => {
    const c = data?.contact;
    if (!c) return;
    setAgencyId(c.agencyId || "");
    setFullName(c.fullName || "");
    setDesignation(c.designation || "");
    setAdditionalCharges(c.additionalCharges || "");
    setMobile(c.mobile || "");
    setLandline(c.landline || "");
    setEmail(c.email || "");
    setOfficeAddress(c.officeAddress || "");
    setProfileUrl(c.profileUrl || "");
  }, [data]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/contacts/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          agencyId,
          fullName: fullName || null,
          designation: designation || null,
          additionalCharges: additionalCharges || null,
          mobile: mobile || null,
          landline: landline || null,
          email: email || null,
          officeAddress: officeAddress || null,
          profileUrl: profileUrl || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      router.push("/contacts");
    },
  });

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <div className="p-4 md:p-5 lg:p-6 max-w-4xl w-full mx-auto">
          {isLoading ? (
            <div className="h-64 rounded-xl bg-card border border-border animate-pulse" />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateMutation.mutate();
              }}
              className="space-y-4"
            >
              <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Link
                    href="/contacts"
                    className="h-9 px-3 rounded-lg border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="size-3.5" />
                    Back
                  </Link>
                  <div>
                    <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                      <BookUser className="size-4.5 text-primary" />
                      Edit Focal Officer: {fullName || "Contact"}
                    </h1>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="h-9.5 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Save className="size-4" />
                  <span>{updateMutation.isPending ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>

              <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Implementing Agency *
                  </label>
                  <select
                    required
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Officer Full Name
                    </label>
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Designation
                    </label>
                    <input
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Additional Charges
                    </label>
                    <input
                      value={additionalCharges}
                      onChange={(e) => setAdditionalCharges(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Mobile
                    </label>
                    <input
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Landline / Tel
                    </label>
                    <input
                      value={landline}
                      onChange={(e) => setLandline(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Office Address / Room
                    </label>
                    <input
                      value={officeAddress}
                      onChange={(e) => setOfficeAddress(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase text-muted-foreground">
                      Official Profile URL
                    </label>
                    <input
                      value={profileUrl}
                      onChange={(e) => setProfileUrl(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
