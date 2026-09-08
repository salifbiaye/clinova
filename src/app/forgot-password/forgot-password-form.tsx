"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const { error: reqError } = await authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      });
      if (reqError) {
        setError("Une erreur est survenue. Réessayez.");
        return;
      }
      setSent(true);
    });
  }

  if (sent) {
    return (
      <div className="text-center text-sm text-ink-700">
        Si cet email correspond à un compte, un lien de réinitialisation vient d&apos;être envoyé.
        <div className="mt-4">
          <Link href="/login" className="text-pine-light hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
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
      {error && (
        <div className="rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      <Button type="submit" disabled={isPending} className="mt-1">
        {isPending ? "Envoi…" : "Envoyer le lien"}
      </Button>
      <Link href="/login" className="text-center text-xs text-ink-600 hover:underline">
        Retour à la connexion
      </Link>
    </form>
  );
}
