import { Suspense } from "react";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DecorativeLeaves } from "@/components/ui/decorative-leaves";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-1 bg-paper">
      <div className="relative hidden w-[42%] shrink-0 overflow-hidden lg:flex lg:flex-col lg:justify-between">
        <Image
          src={"/login.png"}
          alt=""
          fill
          priority
          className="object-cover"
          sizes="42vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-pine/80 via-pine/55 to-pine/85" />
        <div className="relative z-10 p-12">
          <div className="font-display text-2xl font-semibold text-[#F5F1E4]">Clinova</div>
        </div>
        <div className="relative z-10 p-12 text-[#EFEAD9]">
          <p className="font-display text-3xl font-medium leading-snug">
            Vos patients, vos documents, en toute confidentialité.
          </p>
          <p className="mt-4 text-sm text-[#B9C7BA]">
            Dossiers médicaux chiffrés, ordonnances et certificats générés en quelques clics.
          </p>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4">
        <div className="absolute right-4 top-4 z-20">
          <ThemeToggle />
        </div>
        <DecorativeLeaves className="pointer-events-none absolute -top-6 -right-6 h-56 w-56 text-line/70 lg:hidden" />
        <DecorativeLeaves className="pointer-events-none absolute -bottom-10 -left-10 h-56 w-56 rotate-180 text-line/70" />
        <div className="relative z-10 w-full max-w-sm">
          <div className="mb-8 text-center lg:hidden">
            <div className="font-display text-2xl font-semibold text-ink-900">Clinova</div>
          </div>
          <div className="mb-6 text-center lg:text-left">
            <div className="hidden font-display text-2xl font-semibold text-ink-900 lg:block">
              Connexion
            </div>
            <div className="mt-1 text-sm text-ink-600">Connexion à votre espace</div>
          </div>
          <div className="rounded-2xl border border-line bg-card p-7 shadow-sm">
            <Suspense fallback={null}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
