"use client";

import { useRouter } from "next/navigation";

export function DateNav({ value }: { value: string }) {
  const router = useRouter();
  return (
    <input
      type="date"
      defaultValue={value}
      aria-label="Tanggal"
      className="h-9 rounded-[var(--radius-md)] border border-border-strong bg-bg px-2 text-sm text-fg"
      onChange={(e) => {
        if (e.target.value) router.push(`/app/agent/schedule?date=${e.target.value}`);
      }}
    />
  );
}
