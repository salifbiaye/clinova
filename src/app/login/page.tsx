import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Logo } from "@/components/ui/logo";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="grid min-h-screen flex-1 bg-card lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-brand p-14 text-white lg:block">
        <div className="absolute -bottom-44 -right-40 h-[420px] w-[420px] rounded-full bg-brand-strong" />
        <div className="relative">
          <div className="flex items-center gap-4">
            <Logo height={88} className="bg-white" />
            <div className="text-2xl font-bold tracking-tight">ObstetiCare</div>
          </div>
          <h2 className="mt-16 max-w-md text-3xl font-semibold leading-snug">
            Vos patients, vos documents, en toute confidentialité.
          </h2>
          <p className="mt-3 max-w-sm text-white/80">
            Dossiers médicaux chiffrés, ordonnances et certificats générés en quelques clics.
          </p>
        </div>
      </div>

      <div className="relative flex items-center justify-center px-6 py-12">
        <div className="absolute right-4 top-4 z-20">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center gap-3 text-center lg:hidden">
            <Logo height={84} />
            <div className="text-2xl font-bold tracking-tight text-ink-900">ObstetiCare</div>
          </div>
          <h1 className="text-2xl font-semibold text-ink-900">Connexion</h1>
          <p className="mb-6 mt-1 text-sm text-ink-600">Connexion à votre espace</p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
