"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Link2Off as LinkIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!token) {
    return (
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
          <LinkIcon size={22} />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-ink-700">
          Ce lien de réinitialisation est invalide ou a expiré.
        </p>
        <Link
          href="/forgot-password"
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center bg-brand px-5 text-sm font-medium text-white transition-colors duration-200 hover:bg-brand-strong"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    startTransition(async () => {
      const { error: resetError } = await authClient.resetPassword({ newPassword: password, token: token! });
      if (resetError) {
        setError("Ce lien n'est plus valide. Demandez-en un nouveau.");
        return;
      }
      router.push("/login");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Nouveau mot de passe">
        <PasswordInput
          required
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <Field label="Confirmer le mot de passe">
        <PasswordInput
          required
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
      </Field>
      {error && (
        <div className="rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      <Button type="submit" disabled={isPending} className="mt-1">
        {isPending ? "Enregistrement…" : "Réinitialiser le mot de passe"}
      </Button>
    </form>
  );
}
