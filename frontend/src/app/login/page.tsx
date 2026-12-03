"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Landmark, Lock, Mail, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth, type AuthUser } from "@/components/providers";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("tahmid.bd@pakizasoftware.com");
  const [password, setPassword] = useState("Admin@2026");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch<{ user: AuthUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await refreshUser();
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Subtle Ambient Orbs matching CRIPTON aesthetics */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-info/15 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-2xl shadow-xl overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-primary via-primary-glow to-info" />

        <div className="p-6 sm:p-8 space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground flex items-center justify-center shadow-md">
              <Landmark className="size-5.5" />
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight text-foreground">
                CRIPTON e-Governance
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-primary">
                Ministry Intelligence &amp; Pipeline Suite
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/25 text-xs font-semibold text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                Official Email
              </label>
              <div className="relative">
                <Mail className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@pakizasoftware.com"
                  className="w-full h-10 pl-10 pr-3 rounded-xl bg-muted/60 border border-border focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/15 outline-none text-xs font-semibold transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                Password
              </label>
              <div className="relative">
                <Lock className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-10 pl-10 pr-10 rounded-xl bg-muted/60 border border-border focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/15 outline-none text-xs font-semibold transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-xl bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-bold shadow-md hover:opacity-95 transition-all disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Signing in..." : "Sign In to e-Gov Workspace"}
            </button>
          </form>

          {/* Easy Demo Credentials Helper */}
          <div className="p-3.5 rounded-xl bg-muted/50 border border-border/60 space-y-2">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-primary">
              <Sparkles className="size-3.5" />
              <span>Quick Demo Accounts</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail("tahmid.bd@pakizasoftware.com");
                  setPassword("Admin@2026");
                }}
                className="p-2 rounded-lg bg-card border border-border/70 hover:border-primary/50 text-left transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-bold text-foreground">Super Admin</div>
                <div className="text-[9.5px] text-muted-foreground truncate">Tahmid Afsar</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail("demo@egov.gov.bd");
                  setPassword("Demo@2026");
                }}
                className="p-2 rounded-lg bg-card border border-border/70 hover:border-primary/50 text-left transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-bold text-foreground">e-Gov Manager</div>
                <div className="text-[9.5px] text-muted-foreground truncate">A. Kanon (PMO)</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
