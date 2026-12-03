"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Columns3, RotateCcw } from "lucide-react";

export interface ColumnDef {
  key: string;
  label: string;
  locked?: boolean;
}

interface ColumnVisibilityMenuProps {
  columns: ColumnDef[];
  hiddenCols: Record<string, boolean>;
  onToggle: (key: string) => void;
  onReset: () => void;
}

export function useColumnVisibility(storageKey: string, columns: ColumnDef[]) {
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setHiddenCols(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const persist = (next: Record<string, boolean>) => {
    setHiddenCols(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const toggle = (key: string) => {
    const col = columns.find((c) => c.key === key);
    if (col?.locked) return;
    persist({ ...hiddenCols, [key]: !hiddenCols[key] });
  };

  const reset = () => persist({});

  const isVisible = (key: string) => !hiddenCols[key];

  return { hiddenCols, toggle, reset, isVisible };
}

export function ColumnVisibilityMenu({
  columns,
  hiddenCols,
  onToggle,
  onReset,
}: ColumnVisibilityMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const toggleable = columns.filter((c) => !c.locked);
  const visibleCount = toggleable.filter((c) => !hiddenCols[c.key]).length;
  const hiddenCount = toggleable.length - visibleCount;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
          hiddenCount > 0
            ? "border-primary/40 bg-primary/8 text-primary"
            : "border-border hover:bg-muted text-foreground"
        }`}
        title="Show or hide table columns"
      >
        <Columns3 className="size-3.5 text-primary" />
        <span>Columns</span>
        <span className="px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground text-[10px] font-bold">
          {visibleCount}/{toggleable.length}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-border/60 flex items-center justify-between bg-muted/40">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-foreground">
              Show / Hide Columns
            </span>
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={onReset}
                className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="size-3" />
                Show All
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5">
            {toggleable.map((col) => {
              const checked = !hiddenCols[col.key];
              return (
                <button
                  key={col.key}
                  type="button"
                  onClick={() => onToggle(col.key)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-muted/70 transition-colors cursor-pointer"
                >
                  <span className={checked ? "font-semibold text-foreground" : "text-muted-foreground"}>
                    {col.label}
                  </span>
                  <span
                    className={`size-4 rounded border flex items-center justify-center transition-colors ${
                      checked
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-border bg-background"
                    }`}
                  >
                    {checked && <Check className="size-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
