import { ShieldAlert } from "lucide-react";

export function AccessDenied({
  message = "Vous n'avez pas les droits nécessaires pour accéder à cette page.",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-16 text-center">
      <ShieldAlert size={32} className="text-danger" />
      <div className="mt-3 font-display text-xl font-semibold text-ink-900">
        Accès refusé (403)
      </div>
      <p className="mt-1.5 max-w-sm text-sm text-ink-600">{message}</p>
    </div>
  );
}
