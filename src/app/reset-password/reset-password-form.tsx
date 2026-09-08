"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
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
      <div className="text-center text-sm text-ink-700">
        Ce lien de réinitialisation est invalide ou a expiré.
        <div className="mt-4">
          <Link href="/forgot-password" className="text-pine-light hover:underline">
            Demander un nouveau lien
          </Link>
        </div>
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
