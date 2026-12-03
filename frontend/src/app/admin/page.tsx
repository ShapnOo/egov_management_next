"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, History, KeyRound, Plus, ShieldCheck, Users, X } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { apiFetch } from "@/lib/api";
import { useAuth, useToast } from "@/components/providers";

interface AdminUserRow {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface AuditLogRow {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  createdAt: string;
  user?: { fullName: string; email: string } | null;
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tab, setTab] = useState<"users" | "audit">("users");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("Pass@2026");
  const [role, setRole] = useState("BD_EXECUTIVE");

  const { data: usersData } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => apiFetch<{ users: AdminUserRow[] }>("/admin/users"),
    enabled: !!user,
  });

  const { data: auditData } = useQuery({
    queryKey: ["admin-audit-logs"],
    queryFn: () => apiFetch<{ logs: AuditLogRow[] }>("/admin/audit-logs"),
    enabled: !!user && tab === "audit",
  });

  const createUser = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiFetch("/admin/users", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      setIsAddOpen(false);
      setFullName("");
      setEmail("");
    },
  });

  const toggleActive = useMutation({
    mutationFn: (id: string) => apiFetch(`/admin/users/${id}/toggle`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("User status updated");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update status"),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, unknown> }) =>
      apiFetch(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("User updated");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update user"),
  });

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
                <span>Administration</span>
                <ChevronRight className="size-2.5" />
                <span className="text-foreground">Users &amp; Audit</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="size-5 text-primary" />
                <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                  Users, RBAC Roles &amp; Audit Trail
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex p-1 rounded-xl bg-muted border border-border/40">
                <button
                  type="button"
                  onClick={() => setTab("users")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    tab === "users" ? "bg-card text-primary shadow-2xs" : "text-muted-foreground"
                  }`}
                >
                  <Users className="size-3.5" />
                  Users
                </button>
                <button
                  type="button"
                  onClick={() => setTab("audit")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    tab === "audit" ? "bg-card text-primary shadow-2xs" : "text-muted-foreground"
                  }`}
                >
                  <History className="size-3.5" />
                  Audit Logs
                </button>
              </div>
              {user.role === "SUPER_ADMIN" && (
                <button
                  type="button"
                  onClick={() => setIsAddOpen(true)}
                  className="h-9.5 px-4 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="size-4" />
                  Add User
                </button>
              )}
            </div>
          </div>

          {tab === "users" ? (
            <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
              <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {(usersData?.users || []).map((u, idx) => (
                    <tr
                      key={u.id}
                      className={`${
                        idx % 2 === 0 ? "bg-white dark:bg-slate-950" : "bg-slate-50 dark:bg-slate-900"
                      } hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                    >
                      <td className="px-4 py-3 font-bold text-foreground">{u.fullName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        {user.role === "SUPER_ADMIN" && u.id !== user.id ? (
                          <select
                            value={u.role}
                            onChange={(e) =>
                              updateUser.mutate({ id: u.id, body: { role: e.target.value } })
                            }
                            className="h-7 px-2 rounded-lg bg-muted border border-border/60 text-[10.5px] font-bold cursor-pointer"
                          >
                            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            <option value="EGOV_MANAGER">EGOV_MANAGER</option>
                            <option value="BD_EXECUTIVE">BD_EXECUTIVE</option>
                            <option value="ANALYST">ANALYST</option>
                            <option value="EXECUTIVE_VIEWER">EXECUTIVE_VIEWER</option>
                          </select>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold">
                            {u.role}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            u.isActive
                              ? "bg-emerald-500/15 text-emerald-600"
                              : "bg-rose-500/15 text-rose-600"
                          }`}
                        >
                          {u.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {user.role === "SUPER_ADMIN" && u.id !== user.id && (
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => toggleActive.mutate(u.id)}
                              className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                            >
                              {u.isActive ? "Disable" : "Enable"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const newPwd = prompt(`Enter new password for ${u.email} (min 6 chars):`);
                                if (newPwd && newPwd.length >= 6) {
                                  updateUser.mutate({ id: u.id, body: { password: newPwd } });
                                }
                              }}
                              className="text-[11px] font-bold text-amber-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <KeyRound className="size-3" />
                              Reset Pass
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border/80 shadow-xs overflow-hidden">
              <div className="h-[3px] w-full bg-gradient-to-r from-primary via-primary-glow to-primary/50" />
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="text-[10.5px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 border-b border-border">
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Entity</th>
                    <th className="px-4 py-3">Target ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {(auditData?.logs || []).map((log, idx) => (
                    <tr
                      key={log.id}
                      className={`${
                        idx % 2 === 0 ? "bg-white dark:bg-slate-950" : "bg-slate-50 dark:bg-slate-900"
                      } hover:bg-slate-100/70 dark:hover:bg-slate-800/70 transition-colors`}
                    >
                      <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString("en-GB")}
                      </td>
                      <td className="px-4 py-2.5 font-semibold">
                        {log.user?.fullName || "System"}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="px-2 py-0.5 rounded bg-muted text-[10px] font-bold">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-bold">{log.entityType}</td>
                      <td className="px-4 py-2.5 font-mono text-[10.5px] text-muted-foreground">
                        {log.entityId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-border/60 flex items-center justify-between">
              <span className="font-bold text-sm">Create System User</span>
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
                createUser.mutate({ fullName, email, password, role });
              }}
              className="p-5 space-y-3"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Full Name *
                </label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-muted-foreground">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Password *
                  </label>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg bg-muted border border-border text-xs"
                  >
                    <option value="BD_EXECUTIVE">BD Executive</option>
                    <option value="EGOV_MANAGER">e-Gov Manager</option>
                    <option value="ANALYST">Analyst</option>
                    <option value="EXECUTIVE_VIEWER">Executive Viewer</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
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
                  disabled={createUser.isPending}
                  className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
