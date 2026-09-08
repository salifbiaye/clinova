"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { CredentialsResult } from "@/components/ui/credentials-result";
import { toastSuccess, toastError } from "@/lib/toast";
import { createUser } from "../actions";
import type { CreateUserInput } from "../schema";

const EMPTY: CreateUserInput = { name: "", email: "", password: "" };

export function CreateUserModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<CreateUserInput>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ email: string; password: string; emailSent: boolean } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const canSave = form.name.trim() && form.email.trim() && form.password.length >= 8;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        const created = await createUser(form);
        toastSuccess("Secrétaire créée.");
        router.refresh();
        setResult({ email: created.email, password: created.password, emailSent: created.emailSent });
      } catch (e) {
        const message = e instanceof Error ? e.message : "Une erreur est survenue.";
        setError(message);
        toastError(message);
      }
    });
  }

  if (result) {
    return (
      <Modal title="Utilisateur créé" onClose={onClose}>
        <CredentialsResult {...result} onClose={onClose} />
      </Modal>
    );
  }

  return (
    <Modal title="Nouvelle secrétaire" onClose={onClose}>
      <Field label="Nom complet">
        <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
      </Field>
      <Field label="Email">
        <Input
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
      </Field>
      <Field label="Mot de passe" hint="8 caractères minimum. Temporaire — envoyé par email à la création.">
        <PasswordInput
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
        />
      </Field>

      {error && (
        <div className="mb-2 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="mt-4 flex justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose} type="button">
          Annuler
        </Button>
        <Button onClick={handleSave} disabled={!canSave || isPending} type="button">
          <Save size={16} /> {isPending ? "Création…" : "Créer le compte"}
        </Button>
      </div>
    </Modal>
  );
}
