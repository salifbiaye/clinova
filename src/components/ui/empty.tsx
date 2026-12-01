import type { LucideIcon } from "lucide-react";
import { PaperIllustration } from "./paper-illustration";

export function Empty({ title, note, icon: Icon }: { title: string; note?: string; icon?: LucideIcon }) {
  return (
    <div className="border border-line bg-card px-6 py-12 text-center text-ink-600">
      {Icon ? (
        <Icon size={32} className="mx-auto mb-3 text-ink-400" />
      ) : (
        <PaperIllustration className="mx-auto mb-5 h-28 w-auto" />
      )}
      <div className="text-[15px] font-semibold text-ink-900">{title}</div>
      {note && <div className="mt-1 text-sm">{note}</div>}
    </div>
  );
}
