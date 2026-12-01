"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Field, Input } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { StepTransition } from "@/components/ui/step-transition";
import { CredentialsResult } from "@/components/ui/credentials-result";
import { PhoneField } from "@/components/ui/phone-field";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { createCabinet } from "../actions";
import type { CreateCabinetInput } from "../schema";

const BACK_HREF = "/super-admin/cabinets";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GRID = "grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3";

const STEPS = [
  { id: "cabinet", label: "Cabinet" },
  { id: "medecin", label: "Compte médecin" },
];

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

/** Création d'un cabinet + de son médecin, en pleine page (2 étapes). */
export function CabinetCreateForm() {
  const [form, setForm] = useState<CreateCabinetInput>(EMPTY);
  const [step, setStep] = useState(0);
  const [attempted, setAttempted] = useState<number[]>([]);
  const [result, setResult] = useState<{ email: string; password: string; emailSent: boolean; emailError?: string } | null>(null);
  const [medecinNameTouched, setMedecinNameTouched] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const set = (key: keyof CreateCabinetInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  // Tant que "Nom complet" du compte médecin n'a pas été touché, on le pré-remplit depuis
  // "Médecin (ex. Dr Nom)" — même personne dans l'immense majorité des cas.
  function handleMedecinDisplayChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setForm((f) => ({ ...f, medecin: value, medecinName: medecinNameTouched ? f.medecinName : value }));
  }
  function handleMedecinNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setMedecinNameTouched(true);
    setForm((f) => ({ ...f, medecinName: e.target.value }));
  }

  function validateStep(index: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (index === 0) {
      if (!form.nom.trim()) e.nom = "Le nom du cabinet est requis.";
      if (!form.medecin.trim()) e.medecin = "Le nom du médecin est requis.";
      if (!form.specialite.trim()) e.specialite = "La spécialité est requise.";
      if (!form.ville.trim()) e.ville = "La ville est requise.";
    }
    if (index === 1) {
      if (!form.medecinName.trim()) e.medecinName = "Le nom complet est requis.";
      if (!form.medecinEmail.trim()) e.medecinEmail = "L'email est requis.";
      else if (!EMAIL_RE.test(form.medecinEmail.trim())) e.medecinEmail = "Adresse email invalide.";
      if (form.medecinPassword.length < 8) e.medecinPassword = "Le mot de passe doit contenir au moins 8 caractères.";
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
        if (Object.keys(validateStep(i)).length > 0) {
          flagStep(i);
          return;
        }
      }
    }
    setStep(target);
  }

  function handleSave() {
    for (let i = 0; i < STEPS.length; i++) {
      if (Object.keys(validateStep(i)).length > 0) {
        flagStep(i);
        return;
      }
    }
    startTransition(async () => {
      try {
        const created = await createCabinet(form);
        toastSuccess("Cabinet créé.");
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
        <h2 className="mb-1 text-lg font-semibold text-ink-900">Cabinet créé</h2>
        <p className="mb-5 text-sm text-ink-600">Transmettez ces identifiants au médecin.</p>
        <div className="max-w-xl">
          <CredentialsResult {...result} onClose={() => router.push(BACK_HREF)} />
        </div>
      </div>
    );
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
                <div className={GRID}>
                  <Field label="Nom du cabinet *" error={errors.nom}>
                    <Input value={form.nom} aria-invalid={!!errors.nom} onChange={set("nom")} />
                  </Field>
                  <Field label="Médecin (ex. Dr Nom) *" error={errors.medecin}>
                    <Input value={form.medecin} aria-invalid={!!errors.medecin} onChange={handleMedecinDisplayChange} />
                  </Field>
                  <Field label="Spécialité *" error={errors.specialite}>
                    <Input value={form.specialite} aria-invalid={!!errors.specialite} onChange={set("specialite")} />
                  </Field>
                  <Field label="Ville *" error={errors.ville}>
                    <Input value={form.ville} aria-invalid={!!errors.ville} onChange={set("ville")} />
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
              )}
              {s === 1 && (
                <div className={GRID}>
                  <Field label="Nom complet *" error={errors.medecinName}>
                    <Input
                      value={form.medecinName}
                      aria-invalid={!!errors.medecinName}
                      onChange={handleMedecinNameChange}
                    />
                  </Field>
                  <Field label="Email *" error={errors.medecinEmail}>
                    <Input
                      type="email"
                      value={form.medecinEmail}
                      aria-invalid={!!errors.medecinEmail}
                      autoComplete="off"
                      onChange={set("medecinEmail")}
                    />
                  </Field>
                  <Field
                    label="Mot de passe *"
                    error={errors.medecinPassword}
                    hint="8 caractères minimum. Temporaire — envoyé par email à la création."
                  >
                    <PasswordInput
                      value={form.medecinPassword}
                      aria-invalid={!!errors.medecinPassword}
                      autoComplete="new-password"
                      onChange={set("medecinPassword")}
                    />
                  </Field>
                </div>
              )}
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
              <Save size={16} /> {isPending ? "Création…" : "Créer le cabinet"}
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
