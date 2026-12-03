"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  payload?: { budgetLakh?: number; count?: number };
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card/95 backdrop-blur-md border border-border/80 p-3 rounded-xl shadow-xl">
        {label && <p className="font-bold text-xs text-foreground mb-1.5">{label}</p>}
        <div className="space-y-1">
          {payload.map((p, i) => (
            <div key={i} className="flex items-center gap-2 text-[11px]">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: p.color || "var(--primary)" }}
              />
              <span className="text-muted-foreground font-medium">{p.name}:</span>
              <span className="font-bold text-foreground ml-auto">
                {(p.value ?? 0).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

function CardShell({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`group rounded-lg bg-card border border-border/70 p-4 shadow-xs transition-all duration-300 hover:shadow-md hover:border-border/95 relative overflow-hidden ${className}`}
    >
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-primary/10 via-primary/30 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="mb-3.5">
        <h3 className="font-bold tracking-tight text-[13px] text-foreground">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground/80 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function PipelineStageChart({
  data,
}: {
  data: { stage: string; count: number; budgetLakh: number }[];
}) {
  return (
    <CardShell
      title="Software Opportunity Pipeline"
      subtitle="Estimated budget (৳ Lakh) across active e-Governance stages"
      className="xl:col-span-2"
    >
      <div className="h-[235px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} vertical={false} />
            <XAxis
              dataKey="stage"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)", fontWeight: 600 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              tickFormatter={(v) => `৳${v}L`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              name="Budget (৳ Lakh)"
              dataKey="budgetLakh"
              fill="var(--primary)"
              radius={[6, 6, 0, 0]}
              maxBarSize={42}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </CardShell>
  );
}

export function PitchStanceChart({
  data,
}: {
  data: { key: string; name: string; value: number; color: string }[];
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <CardShell
      title="2026 Agency Pitch Readiness"
      subtitle="Qualification & reality-check intelligence mix"
    >
      <div className="relative h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={52}
              outerRadius={72}
              paddingAngle={4}
              stroke="none"
            >
              {data.map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="text-center">
            <div className="text-xl font-extrabold tracking-tight text-foreground">{total}</div>
            <div className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/80">
              Profiled
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-1">
        {data.map((d) => (
          <div
            key={d.key}
            className="flex items-center gap-2 text-xs p-1 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <span className="size-2 rounded-full shrink-0" style={{ background: d.color }} />
            <span className="text-foreground font-medium truncate">{d.name}</span>
            <span className="ml-auto font-bold text-foreground">{d.value}</span>
            <span className="text-muted-foreground/80 font-medium w-9 text-right">
              {total > 0 ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </CardShell>
  );
}
