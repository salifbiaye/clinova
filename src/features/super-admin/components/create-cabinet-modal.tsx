"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { CredentialsResult } from "@/components/ui/credentials-result";
import { PhoneField } from "@/components/ui/phone-field";
import { toastSuccess, toastError } from "@/lib/toast";
import { createCabinet } from "../actions";
import type { CreateCabinetInput } from "../schema";

const EMPTY: CreateCabinetInput = {
  nom: "",
  medecin: "",
  specialite: "",
  adresse: "",
  ville: "",
  telephone: "",
  ordreNum: "",
  autorisationNum: "",
  medecinName: "",
  medecinEmail: "",
  medecinPassword: "",
};

export function CreateCabinetModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<CreateCabinetInput>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ email: string; password: string; emailSent: boolean } | null>(
    null
  );
  const [medecinNameTouched, setMedecinNameTouched] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const set = (key: keyof CreateCabinetInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  // Tant que l'utilisateur n'a pas touché "Nom complet" du compte médecin, on le pré-remplit
  // depuis "Médecin (ex. Dr Nom)" — même personne dans l'immense majorité des cas, sans forcer
  // ces deux champs (affichage cabinet vs compte de connexion) à être structurellement liés.
  function handleMedecinDisplayChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setForm((f) => ({ ...f, medecin: value, medecinName: medecinNameTouched ? f.medecinName : value }));
  }
  function handleMedecinNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMedecinNameTouched(true);
    setForm((f) => ({ ...f, medecinName: e.target.value }));
  }

  const canSave =
    form.nom.trim() &&
    form.medecin.trim() &&
    form.specialite.trim() &&
    form.ville.trim() &&
    form.medecinName.trim() &&
    form.medecinEmail.trim() &&
    form.medecinPassword.length >= 8;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        const created = await createCabinet(form);
        toastSuccess("Cabinet créé.");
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
      <Modal title="Cabinet créé" onClose={onClose}>
        <CredentialsResult {...result} onClose={onClose} />
      </Modal>
    );
  }

  return (
    <Modal title="Nouveau cabinet" onClose={onClose}>
      <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">Cabinet</div>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <Field label="Nom du cabinet">
          <Input value={form.nom} onChange={set("nom")} />
        </Field>
        <Field label="Médecin (ex. Dr Nom)">
          <Input value={form.medecin} onChange={handleMedecinDisplayChange} />
        </Field>
        <Field label="Spécialité">
          <Input value={form.specialite} onChange={set("specialite")} />
        </Field>
        <Field label="Ville">
          <Input value={form.ville} onChange={set("ville")} />
        </Field>
        <Field label="Téléphone">
          <PhoneField value={form.telephone} onChange={(v) => setForm((f) => ({ ...f, telephone: v }))} />
        </Field>
        <Field label="Adresse">
          <Input value={form.adresse} onChange={set("adresse")} />
        </Field>
        <Field label="N° d'inscription ONMS">
          <Input value={form.ordreNum} onChange={set("ordreNum")} />
        </Field>
        <Field label="N° d'autorisation d'exercice">
          <Input value={form.autorisationNum} onChange={set("autorisationNum")} />
        </Field>
      </div>

      <div className="mt-5 mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-500">
        Compte médecin (connexion)
      </div>
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <Field label="Nom complet">
          <Input value={form.medecinName} onChange={handleMedecinNameChange} />
        </Field>
        <Field label="Email">
          <Input type="email" value={form.medecinEmail} onChange={set("medecinEmail")} />
        </Field>
        <Field
          label="Mot de passe"
          className="sm:col-span-2"
          hint="8 caractères minimum. Temporaire — envoyé par email à la création."
        >
          <PasswordInput value={form.medecinPassword} onChange={set("medecinPassword")} />
        </Field>
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="mt-5 flex justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose} type="button">
          Annuler
        </Button>
        <Button onClick={handleSave} disabled={!canSave || isPending} type="button">
          <Save size={16} /> {isPending ? "Création…" : "Créer le cabinet"}
        </Button>
      </div>
    </Modal>
  );
}
