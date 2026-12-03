"use client";

import dynamic from "next/dynamic";

const loading = () => (
  <div className="grid h-64 w-full place-items-center rounded-[var(--radius-md)] border border-border bg-surface-2 text-sm text-muted">
    Memuat grafik…
  </div>
);

export const LeadsBySourceChartLazy = dynamic(
  () => import("./analytics-charts").then((m) => m.LeadsBySourceChart),
  { ssr: false, loading },
);
export const LeadsOverTimeChartLazy = dynamic(
  () => import("./analytics-charts").then((m) => m.LeadsOverTimeChart),
  { ssr: false, loading },
);
