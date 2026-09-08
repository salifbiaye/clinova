"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Select } from "@/components/ui/field";
import { ACTION_LABELS } from "@/features/audit/schema";

export function ActionFilterSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get("action") ?? "";

  function handleChange(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("action", next);
    else params.delete("action");
    params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={value} onChange={(e) => handleChange(e.target.value)} className="max-w-xs">
      <option value="">Tous les types d&apos;action</option>
      {Object.entries(ACTION_LABELS).map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </Select>
  );
}
