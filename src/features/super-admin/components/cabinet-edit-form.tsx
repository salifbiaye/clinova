"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { StepTransition } from "@/components/ui/step-transition";
import { ToggleField } from "@/components/ui/toggle-field";
import { PhoneField } from "@/components/ui/phone-field";
import { AvatarUploadField } from "@/components/ui/avatar-upload-field";
import { initials } from "@/components/ui/avatar";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { updateCabinetAdmin } from "../actions";
import type { UpdateCabinetAdminInput } from "../schema";

const BACK_HREF = "/super-admin/cabinets";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GRID = "grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3";
const STEPS = [
  { id: "cabinet", label: "Cabinet" },
  { id: "medecin", label: "Médecin" },
];

/** Modification d'un cabinet par le super administrateur (2 étapes : cabinet, puis compte du médecin). */
export function CabinetEditForm({ cabinetId, initial }: { cabinetId: string; initial: UpdateCabinetAdminInput }) {
  const [form, setForm] = useState<UpdateCabinetAdminInput>(initial);
  const [step, setStep] = useState(0);
  const [attempted, setAttempted] = useState<number[]>([]);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const set = (key: keyof UpdateCabinetAdminInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function validateStep(index: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (index === 0) {
      if (!form.nom.trim()) e.nom = "Le nom du cabinet est requis.";
      if (!form.medecin.trim()) e.medecin = "Le nom du médecin est requis.";
      if (!form.specialite.trim()) e.specialite = "La spécialité est requise.";
      if (!form.ville.trim()) e.ville = "La ville est requise.";
    }
    if (index === 1 && form.medecinUserId) {
      if (!form.medecinName.trim()) e.medecinName = "Le nom complet est requis.";
      if (!form.medecinEmail.trim()) e.medecinEmail = "L'email est requis.";
      else if (!EMAIL_RE.test(form.medecinEmail.trim())) e.medecinEmail = "Adresse email invalide.";
    }
    return e;
  }
  const errors: Record<string, string> = Object.assign({}, ...attempted.map(validateStep));

  function flagStep(index: number) {
    setAttempted((a) => (a.includes(index) ? a : [...a, index]));
    setStep(index);
    toastError("Complétez les champs obligatoires pour continuer.");
  }
  function goTo(target: number) {
    if (target > step) {
      for (let i = step; i < target; i++) {
        if (Object.keys(validateStep(i)).length > 0) return flagStep(i);
      }
    }
    setStep(target);
  }

  function handleSave() {
    for (let i = 0; i < STEPS.length; i++) {
      if (Object.keys(validateStep(i)).length > 0) return flagStep(i);
    }
    startTransition(async () => {
      try {
        await updateCabinetAdmin(cabinetId, form);
        toastSuccess("Cabinet modifié.");
        router.push(BACK_HREF);
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "Impossible d'enregistrer le cabinet. Vérifiez les champs et réessayez."));
      }
    });
  }

  const isLast = step === STEPS.length - 1;

  return (
    <div>
      <div className="mb-6">
        <Stepper steps={STEPS} current={step} onSelect={goTo} />
      </div>

      <div className="border border-line bg-card p-6 sm:p-8">
        <StepTransition step={step}>
          {(s) => (
            <>
              {s === 0 && (
                <div>
                  <div className={GRID}>
                    <Field label="Nom du cabinet *" error={errors.nom}>
                      <Input value={form.nom} aria-invalid={!!errors.nom} onChange={set("nom")} />
                    </Field>
                    <Field label="Médecin (ex. Dr Nom) *" error={errors.medecin}>
                      <Input value={form.medecin} aria-invalid={!!errors.medecin} onChange={set("medecin")} />
                    </Field>
                    <Field label="Spécialité *" error={errors.specialite}>
                      <Input value={form.specialite} aria-invalid={!!errors.specialite} onChange={set("specialite")} />
                    </Field>
                    <Field label="Ville *" error={errors.ville}>
                      <Input value={form.ville} aria-invalid={!!errors.ville} onChange={set("ville")} />
                    </Field>
                    <Field label="Téléphone">
                      <PhoneField value={form.telephone ?? ""} onChange={(v) => setForm((f) => ({ ...f, telephone: v }))} />
                    </Field>
                    <Field label="Adresse">
                      <Input value={form.adresse ?? ""} onChange={set("adresse")} />
                    </Field>
                    <Field label="N° d'inscription ONMS">
                      <Input value={form.ordreNum ?? ""} onChange={set("ordreNum")} />
                    </Field>
                    <Field label="N° d'autorisation d'exercice">
                      <Input value={form.autorisationNum ?? ""} onChange={set("autorisationNum")} />
                    </Field>
                  </div>
                  <div className="mt-2 border border-line bg-paper px-4 py-3">
                    <ToggleField
                      label="Module obstétrique"
                      hint="Dossier obstétrical sur la fiche patient : grossesses, accouchement, enfants et post-partum."
                      checked={form.moduleObstetrique}
                      onChange={(v) => setForm((f) => ({ ...f, moduleObstetrique: v }))}
                    />
                  </div>
                </div>
              )}
              {s === 1 &&
                (form.medecinUserId ? (
                  <div>
                    <div className="mb-6">
                      <AvatarUploadField
                        image={form.medecinImage ?? null}
                        onChange={(img) => setForm((f) => ({ ...f, medecinImage: img }))}
                        fallbackLabel={initials(
                          form.medecinName.split(" ").slice(-1)[0] ?? "",
                          form.medecinName.split(" ")[0] ?? ""
                        )}
                      />
                    </div>
                    <div className={GRID}>
                      <Field label="Nom complet *" error={errors.medecinName}>
                        <Input value={form.medecinName} aria-invalid={!!errors.medecinName} onChange={set("medecinName")} />
                      </Field>
                      <Field
                        label="Email de connexion *"
                        error={errors.medecinEmail}
                        hint="Le médecin se connectera avec ce nouvel email."
                      >
                        <Input
                          type="email"
                          value={form.medecinEmail}
                          aria-invalid={!!errors.medecinEmail}
                          onChange={set("medecinEmail")}
                        />
                      </Field>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-ink-600">Ce cabinet n&apos;a pas de compte médecin.</p>
                ))}
            </>
          )}
        </StepTransition>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" type="button" onClick={() => router.push(BACK_HREF)} disabled={isPending}>
          Annuler
        </Button>
        <div className="flex gap-2.5">
          {step > 0 && (
            <Button variant="ghost" type="button" onClick={() => setStep(step - 1)} disabled={isPending}>
              <ArrowLeft size={16} /> Précédent
            </Button>
          )}
          {isLast ? (
            <Button type="button" onClick={handleSave} disabled={isPending}>
              <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          ) : (
            <Button type="button" onClick={() => goTo(step + 1)}>
              Suivant <ArrowRight size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
