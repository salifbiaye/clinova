"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { Field, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { StepTransition } from "@/components/ui/step-transition";
import { toastSuccess, toastError } from "@/lib/toast";
import { addConsultation } from "../actions";

const MOTIFS = [
  "Consultation de suivi",
  "Première consultation",
  "Douleur",
  "Fièvre",
  "Renouvellement d'ordonnance",
  "Certificat médical",
  "Vaccination",
  "Autre",
];

const STEPS = [
  { id: "motif", label: "Motif et mesures" },
  { id: "notes", label: "Notes cliniques" },
];

/** Nouvelle consultation en pleine page (2 étapes). Obligatoire : le motif (précisé si « Autre »). */
export function ConsultationForm({ patientId }: { patientId: string }) {
  const [step, setStep] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [motif, setMotif] = useState(MOTIFS[0]);
  const [motifAutre, setMotifAutre] = useState("");
  const [notes, setNotes] = useState("");
  const [poids, setPoids] = useState("");
  const [taille, setTaille] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const backHref = `/patients/${patientId}?tab=consultations`;
  const isAutre = motif === "Autre";
  const finalMotif = isAutre ? motifAutre.trim() : motif;
  const motifError = attempted && finalMotif.length === 0 ? "Précisez le motif de la consultation." : undefined;

  function next() {
    if (finalMotif.length === 0) {
      setAttempted(true);
      toastError("Précisez le motif pour continuer.");
      return;
    }
    setStep(1);
  }

  function handleSave() {
    if (finalMotif.length === 0) {
      setAttempted(true);
      setStep(0);
      toastError("Précisez le motif de la consultation.");
      return;
    }
    startTransition(async () => {
      try {
        await addConsultation(patientId, { motif: finalMotif, notes, poids, taille });
        toastSuccess("Consultation ajoutée.");
        router.push(backHref);
        router.refresh();
      } catch {
        toastError("Impossible d'ajouter la consultation.");
      }
    });
  }

  return (
    <div>
      <div className="mb-6">
        <Stepper steps={STEPS} current={step} onSelect={(i) => (i > step ? next() : setStep(i))} />
      </div>

      <div className="border border-line bg-card p-6 sm:p-8">
        <StepTransition step={step}>
          {(s) => (
            <>
              {s === 0 && (
                <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Motif *">
                    <Select value={motif} onChange={(e) => setMotif(e.target.value)}>
                      {MOTIFS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {isAutre && (
                    <Field label="Précisez le motif *" error={motifError}>
                      <Input
                        value={motifAutre}
                        aria-invalid={!!motifError}
                        onChange={(e) => setMotifAutre(e.target.value)}
                        maxLength={120}
                        placeholder="Ex. : renouvellement de bilan sanguin"
                      />
                    </Field>
                  )}
                  <Field label="Poids (kg)">
                    <Input
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      min="1"
                      max="300"
                      value={poids}
                      onChange={(e) => setPoids(e.target.value)}
                    />
                  </Field>
                  <Field label="Taille (cm)">
                    <Input
                      type="number"
                      inputMode="numeric"
                      step="1"
                      min="30"
                      max="250"
                      value={taille}
                      onChange={(e) => setTaille(e.target.value)}
                    />
                  </Field>
                </div>
              )}
              {s === 1 && (
                <Field label="Notes cliniques" hint={`${notes.length} / 2000`}>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    maxLength={2000}
                    placeholder="Observations, examen clinique, conduite à tenir…"
                    className="min-h-56"
                  />
                </Field>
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
            <Button variant="ghost" type="button" onClick={() => setStep(0)} disabled={isPending}>
              <ArrowLeft size={16} /> Précédent
            </Button>
          )}
          {step === 1 ? (
            <Button type="button" onClick={handleSave} disabled={isPending}>
              <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer la consultation"}
            </Button>
          ) : (
            <Button type="button" onClick={next}>
              Suivant <ArrowRight size={16} />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
