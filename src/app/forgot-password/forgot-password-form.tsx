"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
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
      <div className="flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ok-soft text-ok">
          <MailCheck size={22} />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-ink-700">
          Si cet email correspond à un compte, un lien de réinitialisation vient d&apos;être envoyé. Pensez à vérifier
          vos courriers indésirables.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center border border-line bg-card px-5 text-sm font-medium text-ink-900 transition-colors duration-200 hover:bg-paper-dim"
        >
          Retour à la connexion
        </Link>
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
      <Link href="/login" className="py-1 text-center text-sm text-ink-600 hover:text-ink-900 hover:underline">
        Retour à la connexion
      </Link>
    </form>
  );
}
