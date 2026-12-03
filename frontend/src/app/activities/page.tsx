"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CheckCircle2, ChevronRight, Circle, Edit3, Plus, X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";

interface ActivityRow {
  id: string;
  activityType: string;
  summary: string;
  outcome?: string | null;
  nextFollowUpAt?: string | null;
  isCompleted: boolean;
  agency?: { id: string; nameEn: string; shortCode?: string | null } | null;
  opportunity?: { id: string; opportunityCode: string; titleEn: string } | null;
  employee?: { id: string; nameEn: string } | null;
}

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

export default function ActivitiesPage() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [agencyId, setAgencyId] = useState("");
  const [activityType, setActivityType] = useState("MEETING");
  const [summary, setSummary] = useState("");
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["activities", statusFilter],
    queryFn: () => apiFetch<{ activities: ActivityRow[] }>(`/activities?status=${statusFilter}`),
    enabled: !!user,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-act"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => apiFetch(`/activities/${id}/toggle`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      toast.success("Activity status updated");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update activity"),
  });

  const createMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch("/activities", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      setIsAddOpen(false);
      setSummary("");
      setNextFollowUpAt("");
    },
  });

  const activities = data?.activities || [];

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
                <span>Engagements &amp; Follow-Ups</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Activity Log</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CalendarClock className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Activity &amp; Follow-Up Timeline
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 px-3 rounded-xl bg-muted border border-border/40 text-xs font-semibold outline-none"
              >
                <option value="ALL">All Activities</option>
                <option value="PENDING">Pending Follow-Ups</option>
                <option value="COMPLETED">Completed</option>
              </select>
              <Link
                href="/activities/new"
                className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs flex items-center gap-1.5"
              >
                <Plus className="size-4" />
                Log Activity
              </Link>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border/80 divide-y divide-border/50 overflow-hidden">
            {isLoading && (
              <div className="p-8 text-center text-xs text-muted-foreground">
                Loading activities...
              </div>
            )}
            {activities.map((act) => (
              <div
                key={act.id}
                className={`p-4 flex items-start gap-3.5 hover:bg-muted/30 transition-colors ${
                  act.isCompleted ? "opacity-65" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleMutation.mutate(act.id)}
                  className="mt-0.5 text-primary hover:scale-110 transition-transform cursor-pointer"
                  title={act.isCompleted ? "Mark Pending" : "Mark Completed"}
                >
                  {act.isCompleted ? (
                    <CheckCircle2 className="size-5 text-emerald-500" />
                  ) : (
                    <Circle className="size-5 text-muted-foreground" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[9.5px] font-extrabold uppercase">
                      {act.activityType}
                    </span>
                    {act.agency && (
                      <Link
                        href={`/agencies/${act.agency.id}`}
                        className="text-xs font-bold text-foreground hover:text-primary"
                      >
                        {act.agency.shortCode || act.agency.nameEn}
                      </Link>
                    )}
                    {act.opportunity && (
                      <span className="text-[10.5px] font-mono text-muted-foreground">
                        {act.opportunity.opportunityCode}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs font-semibold mt-1 ${
                      act.isCompleted ? "line-through text-muted-foreground" : "text-foreground"
                    }`}
                  >
                    {act.summary}
                  </p>
                  <div className="text-[10.5px] text-muted-foreground mt-1 flex items-center gap-3">
                    <span>Owner: {act.employee?.nameEn || "Team"}</span>
                    {act.nextFollowUpAt && (
                      <span>
                        Due: {new Date(act.nextFollowUpAt).toLocaleDateString("en-GB")}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/activities/${act.id}/edit`}
                  title="Edit Activity"
                  className="size-8 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center justify-center transition-colors shrink-0"
                >
                  <Edit3 className="size-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </main>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Log Engagement / Follow-Up</span>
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
                createMutation.mutate({
                  agencyId: agencyId || null,
                  activityType,
                  summary,
                  nextFollowUpAt: nextFollowUpAt || null,
                });
              }}
              className="p-5 space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Type
                  </label>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  >
                    {["MEETING", "CALL", "DEMO", "PROPOSAL_SUBMISSION", "TENDER_PREBID", "EMAIL", "NOTE"].map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={nextFollowUpAt}
                    onChange={(e) => setNextFollowUpAt(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Agency (Optional)
                </label>
                <select
                  value={agencyId}
                  onChange={(e) => setAgencyId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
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

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Summary / Action Item *
                </label>
                <textarea
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-muted border border-border text-xs"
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
                  disabled={createMutation.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                >
                  {createMutation.isPending ? "Saving..." : "Save Activity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
