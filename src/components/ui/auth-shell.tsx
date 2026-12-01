import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Logo } from "@/components/ui/logo";

/** Page d'authentification centrée (mot de passe oublié, réinitialisation…) : logo, titre, carte. */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-1 items-center justify-center bg-paper px-4 py-10">
      <div className="absolute right-4 top-4 z-20">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <Logo height={72} />
          <div className="mt-3 text-lg font-bold tracking-tight text-ink-900">ObstetiCare</div>
        </div>
        <div className="border border-line border-t-4 border-t-brand bg-card p-6 sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-ink-900">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
