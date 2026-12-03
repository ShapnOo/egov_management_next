"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  fullNameBn?: string | null;
  role: string;
  avatarUrl?: string | null;
  employee?: {
    id: string;
    employeeCode: string;
    departmentEn?: string | null;
    jobTitleEn?: string | null;
    unitCode?: string | null;
  } | null;
}

type LangMode = "en" | "bn" | "dual";
type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  lang: LangMode;
  setLang: (l: LangMode) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const ToastContext = createContext<ToastContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside Providers");
  return ctx;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside Providers");
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
          },
        },
      }),
  );

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<LangMode>("en");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("egov_lang") as LangMode | null;
      if (savedLang === "en" || savedLang === "bn" || savedLang === "dual") {
        setLangState(savedLang);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = useCallback((l: LangMode) => {
    setLangState(l);
    try {
      localStorage.setItem("egov_lang", l);
    } catch {
      // ignore storage errors
    }
  }, []);

  const pushToast = useCallback((kind: ToastKind, message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toast: ToastContextValue = {
    success: useCallback((m: string) => pushToast("success", m), [pushToast]),
    error: useCallback((m: string) => pushToast("error", m), [pushToast]),
    info: useCallback((m: string) => pushToast("info", m), [pushToast]),
  };

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiFetch<{ user: AuthUser }>("/auth/me");
      setUser(data.user);
    } catch {
      setUser(null);
      if (pathname !== "/login") {
        router.replace("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      router.replace("/login");
    }
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastContext.Provider value={toast}>
        <AuthContext.Provider value={{ user, loading, lang, setLang, refreshUser, logout }}>
          {children}

          {/* Global CRIPTON Toast Stack */}
          <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4 sm:px-0">
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border shadow-xl text-xs font-semibold backdrop-blur-md transition-all ${
                  t.kind === "success"
                    ? "bg-emerald-600 text-white border-emerald-500"
                    : t.kind === "error"
                    ? "bg-rose-600 text-white border-rose-500"
                    : "bg-slate-900 text-white border-slate-700"
                }`}
              >
                {t.kind === "success" ? (
                  <CheckCircle2 className="size-4 shrink-0" />
                ) : t.kind === "error" ? (
                  <AlertCircle className="size-4 shrink-0" />
                ) : (
                  <Info className="size-4 shrink-0" />
                )}
                <span className="flex-1">{t.message}</span>
                <button
                  type="button"
                  onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                  className="opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        </AuthContext.Provider>
      </ToastContext.Provider>
    </QueryClientProvider>
  );
}
