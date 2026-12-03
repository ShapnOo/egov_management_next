"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  FolderKanban,
  Landmark,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldAlert,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import { apiFetch } from "@/lib/api";
import { moduleShortcuts } from "./navigation";

interface SearchResultPayload {
  agencies: { id: string; nameEn: string; nameBn?: string; shortCode?: string }[];
  opportunities: { id: string; opportunityCode: string; titleEn: string; stage: string }[];
  projects: { id: string; adpProjectCode?: string; titleBn: string }[];
  contacts: { id: string; fullName?: string; designation?: string; mobile?: string }[];
}

interface TopbarProps {
  onOpenMobileMenu: () => void;
  alertCount?: number;
}

export function Topbar({ onOpenMobileMenu, alertCount = 2 }: TopbarProps) {
  const { user, lang, setLang, logout } = useAuth();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("egov_theme");
        if (saved === "dark" || saved === "light") return saved;
      } catch {
        // ignore storage errors
      }
    }
    return "light";
  });
  const [greeting, setGreeting] = useState("Good morning");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResultPayload | null>(null);
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setGreeting("Good morning");
    else if (hours < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    try {
      localStorage.setItem("egov_theme", theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("egov-global-search")?.focus();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsLauncherOpen(false);
        setIsProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setIsSearchOpen(false);
      if (launcherRef.current && !launcherRef.current.contains(target)) setIsLauncherOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch<SearchResultPayload>(`/search?q=${encodeURIComponent(q)}`);
        setSearchResults(res);
      } catch {
        setSearchResults(null);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const firstName = user?.fullName?.split(" ")[0] || "Team";
  const initials = (user?.fullName || "EG")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="h-14 px-4 lg:px-5 flex items-center gap-3 border-b border-border/60 bg-card/90 backdrop-blur-md sticky top-0 z-20 transition-colors duration-300 shadow-2xs">
      <button
        type="button"
        onClick={onOpenMobileMenu}
        className="lg:hidden size-9 grid place-items-center rounded-lg hover:bg-muted text-foreground/80"
        title="Open Navigation"
      >
        <Menu className="size-4.5" />
      </button>

      <div className="min-w-0">
        <h1 className="text-sm font-bold tracking-tight text-foreground truncate">
          {greeting}, {firstName} 👋
        </h1>
        <p className="text-[11px] text-muted-foreground/90 font-medium truncate hidden sm:block">
          Ministries, ADP/DPP projects, and 2026 pitch intelligence in one command center.
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Global Command Search (⌘K) */}
        <div className="relative hidden md:block" ref={searchRef}>
          <div className="relative group">
            <Search className="size-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" />
            <input
              id="egov-global-search"
              value={searchQuery}
              onFocus={() => setIsSearchOpen(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search agency, ADP code (224310500), contact..."
              className="w-72 focus:w-88 pl-10 pr-14 h-9.5 rounded-full bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/40 focus:border-primary/80 focus:bg-card focus:ring-4 focus:ring-primary/10 outline-none text-xs transition-all duration-300 font-semibold"
            />
            <kbd className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[9px] font-black px-2 py-0.5 rounded bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-400 select-none pointer-events-none">
              ⌘K
            </kbd>
          </div>

          {isSearchOpen && (
            <div className="absolute right-0 top-11.5 w-[400px] bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-2.5 bg-muted/40 border-b border-border/60 flex items-center justify-between text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                <span>{searchQuery ? "Live Database Results" : "Type to search e-Gov records"}</span>
                <span className="text-[9px] lowercase font-bold">esc to close</span>
              </div>
              <div className="max-h-80 overflow-y-auto p-2 space-y-2">
                {!searchQuery && (
                  <div className="px-3 py-5 text-center text-xs text-muted-foreground">
                    Try searching <span className="font-bold text-foreground">BTV</span>,{" "}
                    <span className="font-bold text-foreground">224423300</span>,{" "}
                    <span className="font-bold text-foreground">মৎস্য</span>, or{" "}
                    <span className="font-bold text-foreground">Mojahidul</span>.
                  </div>
                )}

                {searchResults && (
                  <>
                    {searchResults.agencies.map((a) => (
                      <Link
                        key={a.id}
                        href={`/agencies/${a.id}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/60 transition-colors"
                      >
                        <div className="size-7 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0">
                          <Landmark className="size-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-foreground truncate">
                            {a.nameEn} {a.shortCode ? `(${a.shortCode})` : ""}
                          </div>
                          {a.nameBn && (
                            <div className="text-[10px] text-muted-foreground truncate">{a.nameBn}</div>
                          )}
                        </div>
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                          Agency
                        </span>
                      </Link>
                    ))}

                    {searchResults.projects.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/60 transition-colors"
                      >
                        <div className="size-7 rounded-lg bg-amber-500/10 text-amber-600 grid place-items-center shrink-0">
                          <Building2 className="size-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-foreground truncate">{p.titleBn}</div>
                          <div className="text-[10px] text-muted-foreground">
                            Code: {p.adpProjectCode || "N/A"}
                          </div>
                        </div>
                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600">
                          DPP
                        </span>
                      </div>
                    ))}

                    {searchResults.opportunities.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/60 transition-colors"
                      >
                        <div className="size-7 rounded-lg bg-emerald-500/10 text-emerald-600 grid place-items-center shrink-0">
                          <FolderKanban className="size-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-foreground truncate">{o.titleEn}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {o.opportunityCode} · {o.stage}
                          </div>
                        </div>
                      </div>
                    ))}

                    {searchResults.agencies.length === 0 &&
                      searchResults.projects.length === 0 &&
                      searchResults.opportunities.length === 0 &&
                      searchResults.contacts.length === 0 && (
                        <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                          No matching records found.
                        </div>
                      )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bilingual Mode Toggle (EN / বাং / Dual) */}
        <div className="hidden sm:flex items-center p-0.5 rounded-lg bg-muted border border-border/50 text-[10px] font-bold">
          {(["en", "bn", "dual"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setLang(mode)}
              className={`px-2 py-1 rounded-md transition-all cursor-pointer ${
                lang === mode
                  ? "bg-card text-primary shadow-2xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title={`Display mode: ${mode.toUpperCase()}`}
            >
              {mode === "en" ? "EN" : mode === "bn" ? "বাং" : "Dual"}
            </button>
          ))}
        </div>

        {/* Google-Style Module Launcher */}
        <div className="relative" ref={launcherRef}>
          <button
            type="button"
            onClick={() => setIsLauncherOpen((v) => !v)}
            className="size-9 grid place-items-center rounded-lg hover:bg-muted text-foreground/80 hover:text-foreground transition-colors cursor-pointer"
            title="e-Gov Module Launcher"
          >
            <svg viewBox="0 0 24 24" className="size-4.5 fill-current">
              <path d="M6 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6-12a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm6-12a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0 6a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" />
            </svg>
          </button>

          {isLauncherOpen && (
            <div className="absolute right-0 top-11.5 w-[290px] bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-2.5 bg-muted/40 border-b border-border/60 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                e-Governance Modules
              </div>
              <div className="p-3 grid grid-cols-3 gap-2">
                {moduleShortcuts.map((m) => {
                  const Icon = m.icon;
                  const isLive = true;
                  return (
                    <Link
                      key={m.name}
                      href={isLive ? m.href : "#"}
                      onClick={(e) => {
                        if (!isLive) e.preventDefault();
                        setIsLauncherOpen(false);
                      }}
                      className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-muted/60 transition-colors text-center group"
                    >
                      <div
                        className={`size-10 rounded-xl bg-gradient-to-br ${m.color} flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform`}
                      >
                        <Icon className="size-4.5" />
                      </div>
                      <span className="text-[10px] font-bold text-foreground/85 truncate w-full">
                        {m.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Light / Dark Theme Toggle */}
        <button
          type="button"
          onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          className="size-9 grid place-items-center rounded-lg hover:bg-muted text-foreground/80 transition-colors cursor-pointer"
          title="Toggle Light / Dark Theme"
        >
          {theme === "dark" ? (
            <Sun className="size-4.5 text-amber-400" />
          ) : (
            <Moon className="size-4.5 text-primary" />
          )}
        </button>

        {/* Pitch Risk & Follow-up Bell */}
        <button
          type="button"
          className="relative size-9 grid place-items-center rounded-lg hover:bg-muted text-foreground/80 transition-colors cursor-pointer"
          title="Pitch Guardrail Alerts & Reminders"
        >
          <Bell className={`size-4.5 ${alertCount > 0 ? "text-orange-500" : ""}`} />
          {alertCount > 0 && (
            <span className="absolute top-1 right-1 px-1 py-0.2 text-[8px] font-extrabold bg-orange-500 text-white rounded min-w-[14px] text-center">
              {alertCount}
            </span>
          )}
        </button>

        {/* User Profile */}
        <div className="relative pl-3 border-l border-border/60" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((v) => !v)}
            className="flex items-center gap-2.5 hover:opacity-85 transition-opacity text-left cursor-pointer"
          >
            <div className="text-right hidden lg:block">
              <div className="text-xs font-bold text-foreground">{user?.fullName || "User"}</div>
              <div className="text-[9px] font-bold text-muted-foreground/85">
                {user?.employee?.departmentEn || user?.role || "e-Governance"}
              </div>
            </div>
            <div className="size-9 rounded-full bg-gradient-to-br from-primary to-primary-glow text-primary-foreground text-xs font-extrabold grid place-items-center shadow-2xs">
              {initials}
            </div>
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card shadow-2xl z-50 p-1.5">
              <div className="px-3 py-2 border-b border-border/60 mb-1">
                <p className="text-xs font-extrabold text-foreground">{user?.fullName}</p>
                <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
                <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[9px] font-bold">
                  <ShieldAlert className="size-2.5" />
                  {user?.role}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileOpen(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-muted transition-colors text-left"
              >
                <User className="size-4 text-primary" />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-500/10 transition-colors text-left cursor-pointer"
              >
                <LogOut className="size-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
