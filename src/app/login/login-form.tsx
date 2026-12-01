"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email ou mot de passe incorrect.",
  USER_NOT_FOUND: "Email ou mot de passe incorrect.",
  INVALID_EMAIL: "Adresse email invalide.",
  EMAIL_PASSWORD_DISABLED: "La connexion par email est désactivée.",
  CABINET_SUSPENDED: "Ce cabinet est suspendu. Contactez l'administrateur de la plateforme.",
};

function translateAuthError(code: string | undefined): string {
  if (code && AUTH_ERROR_MESSAGES[code]) return AUTH_ERROR_MESSAGES[code];
  return "Une erreur est survenue. Merci de réessayer.";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailChanged = searchParams.get("email-changed") === "1";
  // Pré-remplit l'email depuis un précédent login "se souvenir de moi". Contrairement à l'état
  // du thème (icône Sun/Moon), un mismatch serveur/client sur la `value` d'un <input> contrôlé
  // n'entraîne pas d'erreur d'hydratation React (traité à part, comme l'autofill navigateur).
  const [email, setEmail] = useState(() =>
    typeof window === "undefined" ? "" : (localStorage.getItem("rememberedEmail") ?? "")
  );
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
        rememberMe,
      });
      if (signInError) {
        if (signInError.status === 429) {
          setError("Trop de tentatives. Merci de réessayer dans quelques instants.");
          return;
        }
        const code = (signInError as { code?: string }).code;
        setError(translateAuthError(code));
        return;
      }
      if (rememberMe) localStorage.setItem("rememberedEmail", email);
      else localStorage.removeItem("rememberedEmail");
      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Email">
        <Input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field
        label={
          <div className="flex items-center justify-between">
            <span>Mot de passe</span>
            <Link href="/forgot-password" className="text-xs font-normal text-ink-500 hover:text-brand-ink hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
        }
      >
        <PasswordInput
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      {emailChanged && (
        <div className="rounded-lg border border-line bg-paper-dim px-3 py-2 text-sm text-ink-700">
          Votre email a été modifié. Reconnectez-vous avec votre nouvel email.
        </div>
      )}
      <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-700">
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          className="h-4 w-4 cursor-pointer accent-brand"
        />
        Se souvenir de moi
      </label>
      {error && (
        <div className="rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      <Button type="submit" disabled={isPending} className="mt-1">
        {isPending ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
