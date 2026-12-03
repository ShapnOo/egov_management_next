"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarClock, Save } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

export default function NewActivityPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [agencyId, setAgencyId] = useState("");
  const [activityType, setActivityType] = useState("MEETING");
  const [summary, setSummary] = useState("");
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-act"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiFetch("/activities", {
        method: "POST",
        body: JSON.stringify({
          agencyId: agencyId || null,
          activityType,
          summary,
          nextFollowUpAt: nextFollowUpAt || null,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      router.push("/activities");
    },
  });

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <div className="p-4 md:p-5 lg:p-6 max-w-3xl w-full mx-auto">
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
                  href="/activities"
                  className="h-9 px-3 rounded-lg border border-border hover:bg-muted text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="size-3.5" />
                  Back
                </Link>
                <div>
                  <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                    <CalendarClock className="size-4.5 text-primary" />
                    Log Engagement / Follow-Up
                  </h1>
                </div>
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="h-9.5 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Save className="size-4" />
                <span>{createMutation.isPending ? "Saving..." : "Save Activity"}</span>
              </button>
            </div>

            <div className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Activity Type
                  </label>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  >
                    {[
                      "MEETING",
                      "CALL",
                      "DEMO",
                      "PROPOSAL_SUBMISSION",
                      "TENDER_PREBID",
                      "EMAIL",
                      "NOTE",
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Agency (Optional)
                  </label>
                  <select
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  >
                    <option value="">-- General / None --</option>
                    {(agencyData?.agencies || []).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.shortCode ? `[${a.shortCode}] ` : ""}
                        {a.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Next Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={nextFollowUpAt}
                    onChange={(e) => setNextFollowUpAt(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-muted border border-border outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Summary / Action Item *
                </label>
                <textarea
                  required
                  rows={4}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full p-3 rounded-xl bg-muted border border-border outline-none"
                />
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
