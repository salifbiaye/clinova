"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { CredentialsResult } from "@/components/ui/credentials-result";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { createUser } from "../actions";
import type { CreateUserInput } from "../schema";

const BACK_HREF = "/settings?tab=utilisateurs";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Création d'une secrétaire en pleine page. Obligatoires : nom, email valide, mot de passe (8 caractères min.). */
export function UserCreateForm() {
  const [form, setForm] = useState<CreateUserInput>({ name: "", email: "", password: "" });
  const [attempted, setAttempted] = useState(false);
  const [result, setResult] = useState<{ email: string; password: string; emailSent: boolean; emailError?: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const errors: Record<string, string> = {};
  if (attempted) {
    if (!form.name.trim()) errors.name = "Le nom est requis.";
    if (!form.email.trim()) errors.email = "L'email est requis.";
    else if (!EMAIL_RE.test(form.email.trim())) errors.email = "Adresse email invalide.";
    if (form.password.length < 8) errors.password = "Le mot de passe doit contenir au moins 8 caractères.";
  }

  function handleSave() {
    setAttempted(true);
    if (!form.name.trim() || !EMAIL_RE.test(form.email.trim()) || form.password.length < 8) {
      toastError("Complétez les champs obligatoires.");
      return;
    }
    startTransition(async () => {
      try {
        const created = await createUser(form);
        toastSuccess("Secrétaire créée.");
        router.refresh();
        setResult({ email: created.email, password: created.password, emailSent: created.emailSent, emailError: created.emailError });
      } catch (e) {
        toastError(userMessage(e, "L'opération a échoué. Vérifiez les champs et réessayez."));
      }
    });
  }

  if (result) {
    return (
      <div className="border border-line bg-card p-6 sm:p-8">
        <h2 className="mb-1 text-lg font-semibold text-ink-900">Compte créé</h2>
        <p className="mb-5 text-sm text-ink-600">Transmettez ces identifiants à la secrétaire.</p>
        <div className="max-w-xl">
          <CredentialsResult {...result} onClose={() => router.push(BACK_HREF)} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="border border-line bg-card p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Nom complet *" error={errors.name}>
            <Input
              value={form.name}
              aria-invalid={!!errors.name}
              autoComplete="off"
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </Field>
          <Field label="Email *" error={errors.email}>
            <Input
              type="email"
              value={form.email}
              aria-invalid={!!errors.email}
              autoComplete="off"
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </Field>
          <Field
            label="Mot de passe *"
            error={errors.password}
            hint="8 caractères minimum. Temporaire — envoyé par email à la création."
          >
            <PasswordInput
              value={form.password}
              aria-invalid={!!errors.password}
              autoComplete="new-password"
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </Field>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" type="button" onClick={() => router.push(BACK_HREF)} disabled={isPending}>
          Annuler
        </Button>
        <Button type="button" onClick={handleSave} disabled={isPending}>
          <Save size={16} /> {isPending ? "Création…" : "Créer le compte"}
        </Button>
      </div>
    </div>
  );
}
