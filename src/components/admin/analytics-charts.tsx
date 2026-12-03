"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

export function LeadsBySourceChart({ data }: { data: { source: string; count: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.86 0.012 95)" vertical={false} />
          <XAxis dataKey="source" tick={{ fill: "oklch(0.48 0.02 155)", fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "oklch(0.48 0.02 155)", fontSize: 11 }} axisLine={false} tickLine={false} width={32} allowDecimals={false} />
          <Tooltip contentStyle={{ background: "oklch(0.99 0.004 95)", border: "1px solid oklch(0.86 0.012 95)", borderRadius: 10, fontSize: 12 }} />
          <Bar dataKey="count" fill="oklch(0.42 0.07 158)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LeadsOverTimeChart({ data }: { data: { date: string; leads: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.86 0.012 95)" vertical={false} />
          <XAxis dataKey="date" tick={{ fill: "oklch(0.48 0.02 155)", fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} axisLine={false} tickLine={false} minTickGap={16} />
          <YAxis tick={{ fill: "oklch(0.48 0.02 155)", fontSize: 11 }} axisLine={false} tickLine={false} width={32} allowDecimals={false} />
          <Tooltip contentStyle={{ background: "oklch(0.99 0.004 95)", border: "1px solid oklch(0.86 0.012 95)", borderRadius: 10, fontSize: 12 }} />
          <Line type="monotone" dataKey="leads" stroke="oklch(0.66 0.10 70)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
