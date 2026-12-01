"use client";

import { useState } from "react";
import { Check, Copy, Mail, MailWarning } from "lucide-react";
import { Button } from "./button";

export function CredentialsResult({
  email,
  password,
  emailSent,
  emailError,
  onClose,
}: {
  email: string;
  password: string;
  emailSent: boolean;
  /** Cause de l'échec d'envoi (voir smtpReason dans lib/mailer.ts). */
  emailError?: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(password).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div>
      <div className="rounded-lg border border-line bg-paper-dim px-4 py-3">
        <div className="text-xs font-medium text-ink-600">Email</div>
        <div className="text-sm text-ink-900">{email}</div>
        <div className="mt-2.5 text-xs font-medium text-ink-600">Mot de passe temporaire</div>
        <div className="flex items-center gap-2">
          <code className="flex-1 truncate rounded-md bg-card px-2.5 py-1.5 font-mono text-sm text-ink-900">
            {password}
          </code>
          <Button type="button" variant="ghost" size="sm" onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "Copié" : "Copier"}
          </Button>
        </div>
      </div>

      <div
        className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
          emailSent ? "bg-brand-soft text-brand-ink" : "border border-danger-line bg-danger-soft text-danger"
        }`}
      >
        {emailSent ? <Mail size={15} /> : <MailWarning size={15} />}
        {emailSent
          ? "Un email avec ces identifiants a été envoyé."
          : `L'email n'a pas pu être envoyé${emailError ? " : " + emailError : "."} Communiquez ce mot de passe manuellement.`}
      </div>

      <p className="mt-3 text-xs text-ink-500">
        Ce mot de passe est temporaire. Pensez à le communiquer à l&apos;intéressé(e) et à lui
        demander de le changer dès sa première connexion.
      </p>

      <div className="mt-4 flex justify-end">
        <Button type="button" onClick={onClose}>
          Fermer
        </Button>
      </div>
    </div>
  );
}
