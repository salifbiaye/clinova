import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <Logo height={80} />
      <div className="mt-6 text-[64px] font-bold leading-none tracking-tight text-brand-ink">404</div>
      <div className="mt-3 text-xl font-semibold text-ink-900">Page introuvable</div>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-600">
        La page que vous cherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/dashboard"
        className="mt-7 inline-flex min-h-11 items-center justify-center bg-brand px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-brand-strong"
      >
        Retour au tableau de bord
      </Link>
    </div>
  );
}
