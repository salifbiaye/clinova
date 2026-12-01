"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Lock, Save } from "lucide-react";
import { Avatar, initials } from "@/components/ui/avatar";
import { Field, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { StepTransition } from "@/components/ui/step-transition";
import { PatientCombobox } from "@/features/patients/components/patient-combobox";
import { toastSuccess, toastError } from "@/lib/toast";
import { createRendezVous, updateRendezVous } from "../actions";
import { RDV_MOTIFS, RDV_DUREES } from "../schema";

type PatientOption = { id: string; nom: string; prenom: string };

export type InitialRendezVous = {
  id: string;
  patientId: string;
  date: string;
  heure: string;
  duree: number;
  motif: string;
  notes: string;
};

const STEPS = [
  { id: "creneau", label: "Patient et créneau" },
  { id: "details", label: "Motif et notes" },
];

/**
 * Rendez-vous en pleine page (2 étapes), création et modification.
 * Obligatoires : patient, date, heure et motif (précisé si « Autre »).
 * `returnHref` : où revenir après enregistrement / annulation (ex. la fiche patient) ; à défaut, l'agenda du jour concerné.
 */
export function RendezVousForm({
  patients,
  defaultDate,
  defaultPatientId,
  initial,
  returnHref,
  lockPatient,
}: {
  patients: PatientOption[];
  defaultDate: string;
  defaultPatientId?: string;
  initial?: InitialRendezVous;
  returnHref?: string;
  /** Lancé depuis la fiche d'un patient : le patient est imposé, affiché en lecture seule. */
  lockPatient?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [attempted, setAttempted] = useState<number[]>([]);
  const [patientId, setPatientId] = useState(initial?.patientId ?? defaultPatientId ?? "");
  const [date, setDate] = useState(initial?.date ?? defaultDate);
  const [heure, setHeure] = useState(initial?.heure ?? "09:00");
  const [duree, setDuree] = useState(initial?.duree ?? 30);
  const isKnownMotif = initial ? RDV_MOTIFS.includes(initial.motif) : true;
  const [motif, setMotif] = useState(isKnownMotif ? (initial?.motif ?? RDV_MOTIFS[0]) : "Autre");
  const [motifAutre, setMotifAutre] = useState(isKnownMotif ? "" : (initial?.motif ?? ""));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const lockedPatient = patients.find((p) => p.id === patientId);
  const isAutre = motif === "Autre";
  const finalMotif = isAutre ? motifAutre.trim() : motif;
  const cancelHref = returnHref ?? `/agenda?date=${date || defaultDate}`;

  function validateStep(index: number): Record<string, string> {
    const e: Record<string, string> = {};
    if (index === 0) {
      if (!patientId) e.patient = "Choisissez un patient.";
      if (!date) e.date = "La date est requise.";
      if (!heure) e.heure = "L'heure est requise.";
    }
    if (index === 1 && finalMotif.length === 0) e.motif = "Précisez le motif du rendez-vous.";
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
        const payload = { patientId, date, heure, duree, motif: finalMotif, notes };
        if (initial) await updateRendezVous(initial.id, payload);
        else await createRendezVous(payload);
        toastSuccess(initial ? "Rendez-vous modifié." : "Rendez-vous créé.");
        router.push(returnHref ?? `/agenda?date=${date}`);
        router.refresh();
      } catch {
        toastError("Impossible d'enregistrer le rendez-vous. Vérifiez les champs et réessayez.");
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
                <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Patient *" error={errors.patient} className="sm:col-span-2 lg:col-span-3">
                    {lockPatient && lockedPatient ? (
                      <div className="flex items-center gap-3 border border-line bg-paper-dim px-3 py-2.5">
                        <Avatar label={initials(lockedPatient.nom, lockedPatient.prenom)} size="sm" />
                        <span className="text-[15px] font-medium text-ink-900">
                          {lockedPatient.prenom} {lockedPatient.nom}
                        </span>
                        <Lock size={14} className="ml-auto text-ink-400" aria-label="Patient imposé" />
                      </div>
                    ) : (
                      <PatientCombobox patients={patients} value={patientId} onChange={setPatientId} />
                    )}
                  </Field>
                  <Field label="Date *" error={errors.date}>
                    <Input type="date" value={date} aria-invalid={!!errors.date} onChange={(e) => setDate(e.target.value)} />
                  </Field>
                  <Field label="Heure *" error={errors.heure}>
                    <Input type="time" value={heure} aria-invalid={!!errors.heure} onChange={(e) => setHeure(e.target.value)} />
                  </Field>
                  <Field label="Durée">
                    <Select value={duree} onChange={(e) => setDuree(Number(e.target.value))}>
                      {RDV_DUREES.map((d) => (
                        <option key={d} value={d}>
                          {d} min
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
              )}
              {s === 1 && (
                <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2">
                  <Field label="Motif *">
                    <Select value={motif} onChange={(e) => setMotif(e.target.value)}>
                      {RDV_MOTIFS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {isAutre && (
                    <Field label="Précisez le motif *" error={errors.motif}>
                      <Input
                        value={motifAutre}
                        aria-invalid={!!errors.motif}
                        onChange={(e) => setMotifAutre(e.target.value)}
                        maxLength={120}
                        placeholder="Ex. : suivi post-opératoire"
                      />
                    </Field>
                  )}
                  <Field label="Notes (facultatif)" className="sm:col-span-2" hint={`${notes.length} / 500`}>
                    <Textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={500}
                      placeholder="Précisions utiles pour la secrétaire ou le médecin…"
                      className="min-h-32"
                    />
                  </Field>
                </div>
              )}
            </>
          )}
        </StepTransition>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" type="button" onClick={() => router.push(cancelHref)} disabled={isPending}>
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
              <Save size={16} /> {isPending ? "Enregistrement…" : initial ? "Enregistrer" : "Créer le rendez-vous"}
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
