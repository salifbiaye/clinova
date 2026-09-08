import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <FileQuestion size={40} className="text-ink-400" />
      <div className="mt-4 font-display text-2xl font-semibold text-ink-900">
        Page introuvable (404)
      </div>
      <p className="mt-2 max-w-sm text-sm text-ink-600">
        La page que vous cherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-pine px-4 py-2.5 text-sm font-semibold text-[#F5F1E4] transition-colors duration-200 hover:bg-pine-light"
      >
        Retour au tableau de bord
      </Link>
    </div>
  );
}
