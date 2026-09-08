"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Select } from "@/components/ui/field";

const ROLE_LABELS: Record<string, string> = {
  MEDECIN: "Médecin",
  SECRETAIRE: "Secrétaire",
};

export function RoleFilterSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get("role") ?? "";

  function handleChange(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("role", next);
    else params.delete("role");
    params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <Select value={value} onChange={(e) => handleChange(e.target.value)} className="max-w-xs">
      <option value="">Tous les rôles</option>
      {Object.entries(ROLE_LABELS).map(([v, label]) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </Select>
  );
}
