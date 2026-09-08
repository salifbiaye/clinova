"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PhoneField } from "@/components/ui/phone-field";
import { toastSuccess, toastError } from "@/lib/toast";
import { updateCabinetSettings } from "../actions";
import type { CabinetInput } from "../schema";

export function CabinetSettingsForm({ cabinet }: { cabinet: CabinetInput }) {
  const [form, setForm] = useState<CabinetInput>(cabinet);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const set = (key: keyof CabinetInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function handleSave() {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      try {
        await updateCabinetSettings(form);
        setSaved(true);
        toastSuccess("Paramètres du cabinet enregistrés.");
        setTimeout(() => setSaved(false), 2500);
      } catch {
        setError("Une erreur est survenue. Vérifiez les champs et réessayez.");
        toastError("Impossible d'enregistrer les paramètres.");
      }
    });
  }

  return (
    <div className="max-w-2xl">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Nom du cabinet">
          <Input value={form.nom} onChange={set("nom")} />
        </Field>
        <Field label="Médecin (ex. Dr Nom)">
          <Input value={form.medecin} onChange={set("medecin")} />
        </Field>
        <Field label="Spécialité">
          <Input value={form.specialite} onChange={set("specialite")} />
        </Field>
        <Field label="Téléphone">
          <PhoneField value={form.telephone} onChange={(v) => setForm((f) => ({ ...f, telephone: v }))} />
        </Field>
        <Field label="Adresse">
          <Input value={form.adresse} onChange={set("adresse")} />
        </Field>
        <Field label="Ville">
          <Input value={form.ville} onChange={set("ville")} />
        </Field>
        <Field label="N° d'inscription au tableau de l'ONMS">
          <Input value={form.ordreNum} onChange={set("ordreNum")} />
        </Field>
        <Field label="N° d'autorisation d'exercice (arrêté ministériel)">
          <Input value={form.autorisationNum} onChange={set("autorisationNum")} />
        </Field>
      </div>

      {error && (
        <div className="mt-3 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="mt-5 flex items-center gap-3">
        <Button onClick={handleSave} disabled={isPending}>
          <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        {saved && <span className="text-sm font-medium text-pine-light">Enregistré ✓</span>}
      </div>
    </div>
  );
}
