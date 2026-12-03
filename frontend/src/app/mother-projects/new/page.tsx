"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Briefcase, Save } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

export default function NewMotherProjectPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [adpCode, setAdpCode] = useState("");
  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [revisionLabel, setRevisionLabel] = useState("");
  const [agencyId, setAgencyId] = useState("");
  const [status, setStatus] = useState("ONGOING");
  const [totalCost, setTotalCost] = useState("");
  const [gobCost, setGobCost] = useState("");
  const [paCost, setPaCost] = useState("");
  const [softwareCost, setSoftwareCost] = useState("");

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-options"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch("/mother-projects", {
        method: "POST",
        body: JSON.stringify({
          adpProjectCode: adpCode || null,
          titleBn,
          titleEn: titleEn || null,
          revisionLabel: revisionLabel || null,
          agencyId: agencyId || null,
          status,
          totalCostLakh: totalCost ? Number(totalCost) : null,
          gobCostLakh: gobCost ? Number(gobCost) : null,
          paCostLakh: paCost ? Number(paCost) : null,
          softwareAllocationLakh: softwareCost ? Number(softwareCost) : null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mother-projects"] });
      router.push("/mother-projects");
    },
  });

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <div className="p-4 md:p-5 lg:p-6 max-w-4xl w-full mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
            className="space-y-4"
          >
            <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Link
                  href="/mother-projects"
                  className="h-9 px-3 rounded-lg border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </Link>
                <div>
                  <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                    <Briefcase className="size-4.5 text-primary" />
                    New Mother Project (ADP / DPP)
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Record ADP Project Code, GoB/PA funding, and Software allocation
                  </p>
                </div>
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="h-9.5 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Save className="size-4" />
                <span>{createMutation.isPending ? "Saving..." : "Save DPP"}</span>
              </button>
            </div>

            <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    ADP Project Code
                  </label>
                  <input
                    value={adpCode}
                    onChange={(e) => setAdpCode(e.target.value)}
                    placeholder="e.g. 224310500"
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Implementing Agency
                  </label>
                  <select
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">-- Select Agency --</option>
                    {(agencyData?.agencies || []).map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.shortCode ? `[${ag.shortCode}] ` : ""}
                        {ag.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="ONGOING">Ongoing</option>
                    <option value="PROPOSED_DPP">Proposed DPP</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REVISED">Revised</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Official Project Title (বাংলা) *
                </label>
                <input
                  required
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    English Title (Optional)
                  </label>
                  <input
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Revision Label
                  </label>
                  <input
                    value={revisionLabel}
                    onChange={(e) => setRevisionLabel(e.target.value)}
                    placeholder="e.g. ১ম সংশোধিত"
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border focus:border-primary focus:bg-card outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Total Cost (৳ Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={totalCost}
                    onChange={(e) => setTotalCost(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    GoB (৳ Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={gobCost}
                    onChange={(e) => setGobCost(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    PA (৳ Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={paCost}
                    onChange={(e) => setPaCost(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-emerald-600">
                    Software Cost (৳ Lakh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={softwareCost}
                    onChange={(e) => setSoftwareCost(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-emerald-500/40 outline-none"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
