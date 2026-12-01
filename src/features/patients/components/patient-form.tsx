"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Field, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { StepTransition } from "@/components/ui/step-transition";
import { AvatarUploadField } from "@/components/ui/avatar-upload-field";
import { PhoneField } from "@/components/ui/phone-field";
import { initials } from "@/components/ui/avatar";
import { toDateInputValue, age } from "@/lib/format";
import { toastSuccess, toastError } from "@/lib/toast";
import { createPatient, updatePatient } from "../actions";
import { GROUPES_SANGUINS, SITUATIONS_MATRIMONIALES, type PatientInput, type PatientRecord } from "../schema";

type PatientFormValues = PatientInput;

const EMPTY: PatientFormValues = {
  prenom: "",
  nom: "",
  dateNaissance: "",
  sexe: "F",
  telephone: "",
  adresse: "",
  allergies: "",
  antecedents: "",
  traitementsEnCours: "",
  groupeSanguin: "",
  contactUrgenceNom: "",
  contactUrgenceTelephone: "",
  avatarImage: null,
  profession: "",
  situationMatrimoniale: "",
  email: "",
  cliniqueId: "",
  antecedentsChirurgicaux: "",
  antecedentsObstetricaux: "",
};

const STEPS = [
  { id: "identite", label: "Identité" },
  { id: "contact", label: "Contact" },
  { id: "medical", label: "Dossier médical" },
];

const TODAY = new Date().toISOString().slice(0, 10);
const NAME_PATTERN = "^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ' -]*$";
const NOTES_MAX = 2000;
const GRID = "grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3";

function fromRecord(initial: PatientRecord): PatientFormValues {
  return {
    prenom: initial.prenom ?? "",
    nom: initial.nom ?? "",
    dateNaissance: toDateInputValue(initial.dateNaissance ?? null),
    sexe: (initial.sexe as PatientFormValues["sexe"]) ?? "F",
    telephone: initial.telephone ?? "",
    adresse: initial.adresse ?? "",
    allergies: initial.allergies ?? "",
    antecedents: initial.antecedents ?? "",
    traitementsEnCours: initial.traitementsEnCours ?? "",
    groupeSanguin: (initial.groupeSanguin as PatientFormValues["groupeSanguin"]) ?? "",
    contactUrgenceNom: initial.contactUrgenceNom ?? "",
    contactUrgenceTelephone: initial.contactUrgenceTelephone ?? "",
    avatarImage: initial.avatarImage ?? null,
    profession: initial.profession ?? "",
    situationMatrimoniale: (initial.situationMatrimoniale as PatientFormValues["situationMatrimoniale"]) ?? "",
    email: initial.email ?? "",
    cliniqueId: initial.cliniqueId ?? "",
    antecedentsChirurgicaux: initial.antecedentsChirurgicaux ?? "",
    antecedentsObstetricaux: initial.antecedentsObstetricaux ?? "",
  };
}

/**
 * Création / modification d'un dossier patient en pleine page, découpée en 3 étapes (identité,
 * contact, dossier médical). Remplace l'ancien panneau latéral, trop long à faire défiler.
 */
export function PatientForm({
  initial,
  cliniques = [],
  moduleObstetrique = false,
}: {
  initial?: PatientRecord;
  cliniques?: { id: string; nom: string }[];
  moduleObstetrique?: boolean;
}) {
  const [form, setForm] = useState<PatientFormValues>(initial ? fromRecord(initial) : EMPTY);
  const [step, setStep] = useState(0);
  const [identityAttempted, setIdentityAttempted] = useState(false);
  const [dateIncomplete, setDateIncomplete] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const set = <K extends keyof PatientFormValues>(key: K) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Le sélecteur natif de <input type="date"> laisse parfois une saisie manuelle incomplète sans
  // jamais déclencher onChange avec une vraie date : `validity.badInput` détecte précisément ce cas.
  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    setDateIncomplete(e.target.validity.badInput);
    setForm((f) => ({ ...f, dateNaissance: e.target.value }));
  }

  const computedAge = form.dateNaissance ? age(form.dateNaissance) : null;
  const identityValid = Boolean(form.prenom.trim() && form.nom.trim());
  const isLast = step === STEPS.length - 1;
  const backHref = initial ? `/patients/${initial.id}` : "/patients";

  function goTo(index: number) {
    if (index > 0 && !identityValid) {
      setStep(0);
      setIdentityAttempted(true);
      toastError("Renseignez d'abord le prénom et le nom.");
      return;
    }
    setStep(index);
  }

  function handleSave() {
    if (!identityValid) {
      setStep(0);
      setIdentityAttempted(true);
      toastError("Le prénom et le nom sont requis.");
      return;
    }
    startTransition(async () => {
      try {
        if (initial) {
          await updatePatient(initial.id, form);
          toastSuccess("Patient modifié.");
          router.push(`/patients/${initial.id}`);
          router.refresh();
        } else {
          const patient = await createPatient(form);
          toastSuccess("Patient créé.");
          router.push(`/patients/${patient.id}`);
        }
      } catch {
        toastError("Impossible d'enregistrer le patient. Vérifiez les champs et réessayez.");
      }
    });
  }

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
            <div className="mb-6">
              <AvatarUploadField
                image={form.avatarImage ?? null}
                onChange={(dataUrl) => setForm((f) => ({ ...f, avatarImage: dataUrl }))}
                fallbackLabel={initials(form.nom, form.prenom)}
              />
            </div>
            <div className={GRID}>
              <Field label="Prénom *" error={identityAttempted && !form.prenom.trim() ? "Le prénom est requis." : undefined}>
                <Input
                  aria-invalid={identityAttempted && !form.prenom.trim()}
                  value={form.prenom}
                  onChange={set("prenom")}
                  required
                  maxLength={60}
                  pattern={NAME_PATTERN}
                  title="Lettres, espaces, tirets et apostrophes uniquement"
                  autoComplete="given-name"
                />
              </Field>
              <Field label="Nom *" error={identityAttempted && !form.nom.trim() ? "Le nom est requis." : undefined}>
                <Input
                  aria-invalid={identityAttempted && !form.nom.trim()}
                  value={form.nom}
                  onChange={set("nom")}
                  required
                  maxLength={60}
                  pattern={NAME_PATTERN}
                  title="Lettres, espaces, tirets et apostrophes uniquement"
                  autoComplete="family-name"
                />
              </Field>
              <Field
                label="Date de naissance"
                hint={dateIncomplete ? "Date incomplète — vérifiez jour/mois/année." : undefined}
              >
                <Input type="date" value={form.dateNaissance} onChange={handleDateChange} max={TODAY} />
              </Field>
              <Field label="Âge">
                <Input
                  value={computedAge !== null ? `${computedAge} ans` : "—"}
                  readOnly
                  tabIndex={-1}
                  className="cursor-default text-ink-600"
                />
              </Field>
              <Field label="Sexe">
                <Select value={form.sexe} onChange={set("sexe")}>
                  <option value="F">Féminin</option>
                  <option value="M">Masculin</option>
                  <option value="A">Autre</option>
                </Select>
              </Field>
              <Field label="Situation matrimoniale">
                <Select value={form.situationMatrimoniale} onChange={set("situationMatrimoniale")}>
                  <option value="">—</option>
                  {SITUATIONS_MATRIMONIALES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Profession">
                <Input value={form.profession} onChange={set("profession")} maxLength={100} />
              </Field>
            </div>
          </div>
        )}

        {s === 1 && (
          <div>
            <div className={GRID}>
              <Field label="Téléphone">
                <PhoneField
                  value={form.telephone ?? ""}
                  onChange={(v) => setForm((f) => ({ ...f, telephone: v }))}
                />
              </Field>
              <Field label="Email">
                <Input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
              </Field>
              <Field label="Adresse">
                <Input value={form.adresse} onChange={set("adresse")} autoComplete="street-address" />
              </Field>
              {cliniques.length > 0 && (
                <Field label="Clinique">
                  <Select value={form.cliniqueId} onChange={set("cliniqueId")}>
                    <option value="">— Aucune —</option>
                    {cliniques.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nom}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>
            <h3 className="mb-3 mt-2 border-b border-line pb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-ink">
              Personne à contacter en urgence
            </h3>
            <div className={GRID}>
              <Field label="Nom">
                <Input value={form.contactUrgenceNom} onChange={set("contactUrgenceNom")} maxLength={80} />
              </Field>
              <Field label="Téléphone">
                <PhoneField
                  value={form.contactUrgenceTelephone ?? ""}
                  onChange={(v) => setForm((f) => ({ ...f, contactUrgenceTelephone: v }))}
                />
              </Field>
            </div>
          </div>
        )}

        {s === 2 && (
          <div>
            <div className={GRID}>
              <Field label="Groupe sanguin">
                <Select value={form.groupeSanguin} onChange={set("groupeSanguin")}>
                  <option value="">Inconnu</option>
                  {GROUPES_SANGUINS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Allergies connues">
              <Textarea
                value={form.allergies}
                onChange={set("allergies")}
                placeholder="Ex. : pénicilline, arachides — laisser vide si aucune allergie connue"
                maxLength={NOTES_MAX}
                className="min-h-16"
              />
            </Field>
            <Field label="Antécédents médicaux">
              <Textarea
                value={form.antecedents}
                onChange={set("antecedents")}
                placeholder="Ex. : diabète, hypertension…"
                maxLength={NOTES_MAX}
              />
            </Field>
            <Field label="Antécédents chirurgicaux">
              <Textarea
                value={form.antecedentsChirurgicaux}
                onChange={set("antecedentsChirurgicaux")}
                placeholder="Ex. : appendicectomie (2015), césarienne…"
                maxLength={NOTES_MAX}
                className="min-h-16"
              />
            </Field>
            {moduleObstetrique && (
              <Field label="Antécédents obstétricaux">
                <Textarea
                  value={form.antecedentsObstetricaux}
                  onChange={set("antecedentsObstetricaux")}
                  placeholder="Ex. : 2 accouchements par voie basse, 1 fausse couche…"
                  maxLength={NOTES_MAX}
                  className="min-h-16"
                />
              </Field>
            )}
            <Field label="Traitements en cours">
              <Textarea
                value={form.traitementsEnCours}
                onChange={set("traitementsEnCours")}
                placeholder="Ex. : nom du médicament, dosage, fréquence…"
                maxLength={NOTES_MAX}
                className="min-h-16"
              />
            </Field>
          </div>
        )}
            </>
          )}
        </StepTransition>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" type="button" onClick={() => router.push(backHref)} disabled={isPending}>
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
              <Save size={16} /> {isPending ? "Enregistrement…" : initial ? "Enregistrer" : "Créer le dossier"}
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
