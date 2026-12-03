"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  File,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Settings,
  X,
} from "lucide-react";
import { egovNav } from "./navigation";
import { useAuth } from "@/components/providers";

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const scrollRef = useRef<HTMLElement>(null);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {
      "Ministries & Agencies": true,
      "Projects & Pipeline": true,
    };
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("egov_sidebar_menus");
      if (saved) {
        try {
          return { ...JSON.parse(saved), ...initial };
        } catch {
          return initial;
        }
      }
    }
    return initial;
  });

  useEffect(() => {
    sessionStorage.setItem("egov_sidebar_menus", JSON.stringify(openMenus));
  }, [openMenus]);

  useEffect(() => {
    if (scrollRef.current) {
      const savedScroll = sessionStorage.getItem("egov_sidebar_scroll");
      if (savedScroll) {
        scrollRef.current.scrollTop = parseInt(savedScroll, 10);
      }
    }
  }, []);

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    sessionStorage.setItem("egov_sidebar_scroll", e.currentTarget.scrollTop.toString());
  };

  const sidebarContent = (
    <>
      {/* Brand Header with CRIPTON 3D Flip Logo */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-sidebar-border/80">
        <Link
          href="/"
          onClick={() => onCloseMobile?.()}
          className="flex items-center gap-2.5 group transition-all duration-300 cursor-pointer relative z-50"
        >
          <div className="absolute left-[66px] top-[88%] opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 pointer-events-none z-50">
            <div className="bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-1.5 rounded-lg shadow-xl flex items-center gap-1.5 whitespace-nowrap">
              <LayoutDashboard className="size-3" />
              e-Governance Command Center
            </div>
          </div>

          <div className="relative size-8.5 rounded-xl text-sm tracking-tight [perspective:1000px] shrink-0">
            <div className="relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-glow font-extrabold text-primary-foreground shadow-[0_4px_12px_oklch(0.48_0.19_255/0.25)] flex items-center justify-center rounded-xl [backface-visibility:hidden]">
                E
              </div>
              <div className="absolute inset-0 bg-sidebar-primary text-primary-foreground flex items-center justify-center rounded-xl [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-md border-2 border-primary/20">
                <ArrowLeft className="size-4.5" />
              </div>
            </div>
          </div>

          <div className="leading-tight truncate">
            <div className="font-extrabold tracking-tight text-[13px] text-sidebar-foreground group-hover:text-primary transition-colors duration-300 truncate">
              e-Governance
            </div>
            <div className="text-[9px] uppercase tracking-[0.2em] font-bold text-sidebar-primary flex items-center gap-1">
              <span>CRIPTON</span>
              <span className="opacity-40">•</span>
              <span className="text-amber-500 font-black">SUITE</span>
            </div>
          </div>
        </Link>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground/70"
            title="Close Menu"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-none"
      >
        <div className="px-2.5 pb-2 text-[9px] font-extrabold uppercase tracking-widest text-sidebar-foreground/45">
          GovTech &amp; Pipeline
        </div>

        {egovNav.map((item) => {
          const Icon = item.icon;
          const isParentActive =
            item.href === pathname ||
            (item.subitems && item.subitems.some((sub) => sub.href === pathname));

          if (!item.subitems) {
            return (
              <div
                key={item.label}
                className="border-b border-sidebar-border/30 last:border-0 pb-1"
              >
                <Link
                  href={item.href || "/"}
                  onClick={() => onCloseMobile?.()}
                  className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[12px] font-semibold transition-all duration-200 ${
                    isParentActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-2xs font-bold"
                      : "text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  }`}
                >
                  <Icon className="size-3.5 transition-transform duration-300 group-hover:scale-110 group-hover:text-sidebar-primary" />
                  <span className="truncate">{item.label}</span>
                  {isParentActive && (
                    <span className="ml-auto size-1.5 rounded-full bg-sidebar-primary shadow-[0_0_8px_var(--sidebar-primary)] animate-pulse" />
                  )}
                </Link>
              </div>
            );
          }

          const isOpen = !!openMenus[item.label];

          return (
            <div
              key={item.label}
              className="border-b border-sidebar-border/30 last:border-0 pb-1"
            >
              <button
                type="button"
                onClick={() => toggleMenu(item.label)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                  isParentActive
                    ? "bg-sidebar-accent/50 text-sidebar-foreground font-bold"
                    : "text-sidebar-foreground/85 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon
                  className={`size-3.5 transition-transform duration-300 ${
                    isParentActive ? "text-primary" : "text-sidebar-foreground/70"
                  }`}
                />
                <span className="flex-1 truncate text-left">{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="bg-amber-500/10 text-amber-600 text-[10px] font-bold px-1.5 py-0.5 rounded-md mr-1 leading-none border border-amber-500/20">
                    {item.count}
                  </span>
                )}
                {isOpen ? (
                  <ChevronDown className="size-3.5 text-sidebar-foreground/45 transition-transform duration-300" />
                ) : (
                  <ChevronRight className="size-3.5 text-sidebar-foreground/45 transition-transform duration-300" />
                )}
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 space-y-0.5 pl-3.5 bg-sidebar-accent/25 rounded-xl ${
                  isOpen ? "max-h-[800px] opacity-100 py-1.5 mt-0.5" : "max-h-0 opacity-0"
                }`}
              >
                {item.subitems.map((sub) => {
                  const isSubActive = sub.href === pathname;
                  return (
                    <Link
                      key={sub.label}
                      href={sub.soon ? "#" : sub.href}
                      onClick={(e) => {
                        if (sub.soon) {
                          e.preventDefault();
                        } else {
                          onCloseMobile?.();
                        }
                      }}
                      title={sub.soon ? "Coming in next module step" : sub.label}
                      className={`group flex items-center justify-between px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-150 ${
                        isSubActive
                          ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <File
                          className={`size-3 shrink-0 ${
                            isSubActive ? "text-primary-foreground" : "text-sidebar-foreground/45"
                          }`}
                        />
                        <span className="truncate">{sub.label}</span>
                      </div>
                      {sub.soon && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20 shrink-0">
                          Next
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer Controls */}
      <div className="p-3 border-t border-sidebar-border/80 flex items-center justify-between gap-1 text-[11px]">
        <Link
          href="/settings"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors group"
        >
          <Settings className="size-3.5 transition-transform duration-300 group-hover:rotate-45" />
          <span>Settings</span>
        </Link>
        <Link
          href="/"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors group"
        >
          <LifeBuoy className="size-3.5 transition-transform duration-300 group-hover:scale-110" />
          <span>Guide</span>
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sidebar-foreground/60 hover:text-rose-600 hover:bg-rose-500/10 transition-colors group cursor-pointer"
          title="Sign Out"
        >
          <LogOut className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 text-rose-500" />
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex w-64 h-screen sticky top-0 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onCloseMobile} />
          <aside className="relative z-10 w-64 h-full flex flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
