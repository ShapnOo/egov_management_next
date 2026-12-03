"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarClock, Save, Trash2 } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/components/providers";

interface ActivityDetail {
  id: string;
  agencyId?: string | null;
  opportunityId?: string | null;
  activityType: string;
  summary: string;
  outcome?: string | null;
  nextFollowUpAt?: string | null;
  isCompleted: boolean;
}

interface AgencyOption {
  id: string;
  nameEn: string;
  shortCode?: string | null;
}

const ACTIVITY_TYPES = [
  "MEETING",
  "CALL",
  "DEMO",
  "PROPOSAL_SUBMISSION",
  "TENDER_PREBID",
  "EMAIL",
  "NOTE",
];

export default function EditActivityPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [agencyId, setAgencyId] = useState("");
  const [activityType, setActivityType] = useState("MEETING");
  const [summary, setSummary] = useState("");
  const [outcome, setOutcome] = useState("");
  const [nextFollowUpAt, setNextFollowUpAt] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);

  const { data: actData, isLoading } = useQuery({
    queryKey: ["activity-detail", id],
    queryFn: () => apiFetch<{ activity: ActivityDetail }>(`/activities/${id}`),
    enabled: !!user && !!id,
  });

  const { data: agencyData } = useQuery({
    queryKey: ["agencies-for-act-edit"],
    queryFn: () => apiFetch<{ agencies: AgencyOption[] }>("/agencies"),
    enabled: !!user,
  });

  useEffect(() => {
    const a = actData?.activity;
    if (!a) return;
    setAgencyId(a.agencyId || "");
    setActivityType(a.activityType || "MEETING");
    setSummary(a.summary || "");
    setOutcome(a.outcome || "");
    setNextFollowUpAt(a.nextFollowUpAt ? a.nextFollowUpAt.slice(0, 10) : "");
    setIsCompleted(!!a.isCompleted);
  }, [actData]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/activities/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          agencyId: agencyId || null,
          activityType,
          summary: summary.trim(),
          outcome: outcome.trim() || null,
          nextFollowUpAt: nextFollowUpAt || null,
          isCompleted,
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      router.push("/activities");
    },
    onError: (err: Error) => setErrorMsg(err.message || "Failed to update activity"),
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiFetch(`/activities/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      router.push("/activities");
    },
    onError: (err: Error) => setErrorMsg(err.message || "Failed to delete activity"),
  });

  if (authLoading || !user) return null;

  const canDelete = user.role === "SUPER_ADMIN" || user.role === "EGOV_MANAGER";

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
      <main className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="p-4 md:p-6 max-w-3xl w-full mx-auto space-y-4">
          <div className="bg-card rounded-xl border border-border/80 p-4 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/activities"
                className="size-9 rounded-xl border border-border hover:bg-muted grid place-items-center"
              >
                <ArrowLeft className="size-4" />
              </Link>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Engagements &amp; Follow-Ups
                </div>
                <h1 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                  <CalendarClock className="size-4.5 text-primary" />
                  <span>Edit Activity</span>
                </h1>
              </div>
            </div>

            {canDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Delete this activity?")) deleteMutation.mutate();
                }}
                disabled={deleteMutation.isPending}
                className="h-9 px-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 hover:bg-rose-600 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="size-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-semibold text-rose-600">
              {errorMsg}
            </div>
          )}

          {isLoading ? (
            <div className="bg-card rounded-xl border border-border/80 p-8 text-center text-xs text-muted-foreground">
              Loading activity...
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setErrorMsg(null);
                updateMutation.mutate();
              }}
              className="bg-card rounded-xl border border-border/80 p-5 shadow-xs space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Activity Type
                  </label>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    {ACTIVITY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Agency / Organization
                  </label>
                  <select
                    value={agencyId}
                    onChange={(e) => setAgencyId(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  >
                    <option value="">General / Internal</option>
                    {(agencyData?.agencies || []).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.shortCode ? `${a.shortCode} — ${a.nameEn}` : a.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Summary / Notes *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full mt-1 p-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Outcome / Next Step
                  </label>
                  <textarea
                    rows={2}
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    className="w-full mt-1 p-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Next Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={nextFollowUpAt}
                    onChange={(e) => setNextFollowUpAt(e.target.value)}
                    className="w-full mt-1 h-9 px-3 rounded-lg bg-muted border border-border/60 focus:border-primary focus:bg-card outline-none"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={(e) => setIsCompleted(e.target.checked)}
                      className="size-4 accent-primary"
                    />
                    <span>Mark as Completed</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-border/60 flex items-center justify-end gap-2">
                <Link
                  href="/activities"
                  className="h-9 px-4 rounded-xl border border-border hover:bg-muted text-xs font-semibold inline-flex items-center"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="h-9 px-5 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="size-3.5" />
                  <span>{updateMutation.isPending ? "Saving..." : "Save Activity"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
