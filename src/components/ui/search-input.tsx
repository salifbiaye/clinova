"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";

export function SearchInput({
  placeholder,
  paramName = "q",
  pageParamName = "page",
}: {
  placeholder: string;
  paramName?: string;
  pageParamName?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get(paramName) ?? "");
  const [, startTransition] = useTransition();

  function handleChange(next: string) {
    setValue(next);
    const params = new URLSearchParams(searchParams);
    if (next) params.set(paramName, next);
    else params.delete(paramName);
    params.delete(pageParamName);
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="relative flex-1">
      <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
      <input
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-line bg-card py-2.5 pl-10 pr-3 text-base text-ink-900 sm:text-[15px] transition-colors duration-200 outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
      />
    </div>
  );
}
