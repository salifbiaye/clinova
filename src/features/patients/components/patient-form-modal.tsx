"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Field, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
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

const TODAY = new Date().toISOString().slice(0, 10);
const NAME_PATTERN = "^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ' -]*$";
const NOTES_MAX = 2000;

export function PatientFormModal({
  onClose,
  initial,
  cliniques = [],
  moduleObstetrique = false,
}: {
  onClose: () => void;
  initial?: PatientRecord;
  cliniques?: { id: string; nom: string }[];
  moduleObstetrique?: boolean;
}) {
  const [form, setForm] = useState<PatientFormValues>(
    initial
      ? {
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
        }
      : EMPTY
  );
  const [error, setError] = useState<string | null>(null);
  const [dateIncomplete, setDateIncomplete] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const set = <K extends keyof PatientFormValues>(key: K) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Le sélecteur natif de <input type="date"> laisse parfois une saisie manuelle (jour/mois/année
  // tapés au clavier) incomplète sans jamais déclencher onChange avec une vraie date — la valeur
  // envoyée reste alors vide, silencieusement, ce qui ressemble à "la date ne se sauvegarde pas".
  // `validity.badInput` détecte précisément ce cas pour prévenir l'utilisateur avant l'envoi.
  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    setDateIncomplete(e.target.validity.badInput);
    setForm((f) => ({ ...f, dateNaissance: e.target.value }));
  }

  const computedAge = form.dateNaissance ? age(form.dateNaissance) : null;
  const canSave = form.prenom.trim() && form.nom.trim();

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        if (initial) {
          await updatePatient(initial.id, form);
          toastSuccess("Patient modifié.");
          router.refresh();
          onClose();
        } else {
          const patient = await createPatient(form);
          toastSuccess("Patient créé.");
          onClose();
          router.push(`/patients/${patient.id}`);
        }
      } catch {
        setError("Une erreur est survenue. Vérifiez les champs et réessayez.");
        toastError("Impossible d'enregistrer le patient.");
      }
    });
  }

  return (
    <Sheet title={initial ? "Modifier le patient" : "Nouveau patient"} onClose={onClose}>
      <div className="mb-4">
        <AvatarUploadField
          image={form.avatarImage ?? null}
          onChange={(dataUrl) => setForm((f) => ({ ...f, avatarImage: dataUrl }))}
          fallbackLabel={initials(form.nom, form.prenom)}
        />
      </div>
      <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        <Field label="Prénom">
          <Input
            value={form.prenom}
            onChange={set("prenom")}
            required
            maxLength={60}
            pattern={NAME_PATTERN}
            title="Lettres, espaces, tirets et apostrophes uniquement"
            autoComplete="given-name"
          />
        </Field>
        <Field label="Nom">
          <Input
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
            className="cursor-default text-ink-500"
          />
        </Field>
        <Field label="Sexe">
          <Select value={form.sexe} onChange={set("sexe")}>
            <option value="F">Féminin</option>
            <option value="M">Masculin</option>
            <option value="A">Autre</option>
          </Select>
        </Field>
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
        <Field label="Téléphone">
          <PhoneField value={form.telephone ?? ""} onChange={(v) => setForm((f) => ({ ...f, telephone: v }))} />
        </Field>
        <Field label="Email">
          <Input type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        </Field>
        <Field label="Adresse">
          <Input value={form.adresse} onChange={set("adresse")} autoComplete="street-address" />
        </Field>
        <Field label="Profession">
          <Input value={form.profession} onChange={set("profession")} maxLength={100} />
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
        {cliniques.length > 0 && (
          <Field label="Clinique" className="sm:col-span-2">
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
      <div className="mt-3 grid grid-cols-1 gap-x-3 sm:grid-cols-2">
        <Field label="Contact d'urgence — nom">
          <Input value={form.contactUrgenceNom} onChange={set("contactUrgenceNom")} maxLength={80} />
        </Field>
        <Field label="Contact d'urgence — téléphone">
          <PhoneField
            value={form.contactUrgenceTelephone ?? ""}
            onChange={(v) => setForm((f) => ({ ...f, contactUrgenceTelephone: v }))}
          />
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
          placeholder="Ex. : diabète, hypertension, chirurgies antérieures…"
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
          <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </Sheet>
  );
}
