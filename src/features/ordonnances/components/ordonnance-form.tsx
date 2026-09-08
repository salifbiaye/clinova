"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Plus, Printer, Trash2 } from "lucide-react";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/ui/page-header";
import { PatientCombobox } from "@/features/patients/components/patient-combobox";
import { createOrdonnance } from "../actions";
import type { Medicament } from "../schema";
import { triggerDownload } from "@/lib/download";
import { toastSuccess, toastError } from "@/lib/toast";

type PatientOption = {
  id: string;
  nom: string;
  prenom: string;
  allergies: string | null;
};

function emptyMed(): Medicament {
  return { nom: "", dosage: "", posologie: "", duree: "" };
}

export function OrdonnanceForm({
  patients,
  initialPatientId,
}: {
  patients: PatientOption[];
  initialPatientId?: string;
}) {
  const [patientId, setPatientId] = useState(initialPatientId ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [medicaments, setMedicaments] = useState<Medicament[]>([emptyMed()]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const patient = patients.find((p) => p.id === patientId);
  const canSave = patientId && medicaments.some((m) => m.nom.trim());

  function updateMed(index: number, key: keyof Medicament, value: string) {
    setMedicaments((meds) => meds.map((m, i) => (i === index ? { ...m, [key]: value } : m)));
  }

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      try {
        const ordonnance = await createOrdonnance({
          patientId,
          date,
          medicaments: medicaments.filter((m) => m.nom.trim()),
        });
        await triggerDownload(`/api/pdf/ordonnance/${ordonnance.id}`);
        toastSuccess("Ordonnance générée.");
        setMedicaments([emptyMed()]);
        router.refresh();
      } catch {
        setError("Une erreur est survenue. Vérifiez les champs et réessayez.");
        toastError("Impossible de générer l'ordonnance.");
      }
    });
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Patient">
          <PatientCombobox patients={patients} value={patientId} onChange={setPatientId} />
        </Field>
        <Field label="Date du document">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>

      {patient?.allergies && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-danger-line bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
          <AlertCircle size={15} className="shrink-0" /> Allergies connues : {patient.allergies}
        </div>
      )}

      <div className="mt-6">
        <SectionTitle>Médicaments</SectionTitle>
        <div className="mt-3 flex flex-col gap-2.5">
          {medicaments.map((m, i) => (
            <div
              key={i}
              className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-card p-3.5 sm:grid-cols-[2fr_1fr_2fr_1fr_auto] sm:items-start sm:gap-2.5"
            >
              <Field label={i === 0 ? "Médicament" : undefined} className="col-span-2 sm:col-span-1">
                <Input
                  value={m.nom}
                  onChange={(e) => updateMed(i, "nom", e.target.value)}
                  placeholder="Nom du médicament"
                />
              </Field>
              <Field label={i === 0 ? "Dosage" : undefined}>
                <Input value={m.dosage} onChange={(e) => updateMed(i, "dosage", e.target.value)} placeholder="500 mg" />
              </Field>
              <Field label={i === 0 ? "Posologie" : undefined}>
                <Input
                  value={m.posologie}
                  onChange={(e) => updateMed(i, "posologie", e.target.value)}
                  placeholder="1 comprimé 3x/jour"
                />
              </Field>
              <Field label={i === 0 ? "Durée" : undefined}>
                <Input value={m.duree} onChange={(e) => updateMed(i, "duree", e.target.value)} placeholder="7 jours" />
              </Field>
              <Button
                variant="ghost"
                size="sm"
                type="button"
                aria-label="Retirer"
                onClick={() => setMedicaments((meds) => meds.filter((_, idx) => idx !== i))}
                className={i === 0 ? "sm:mt-6" : ""}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          type="button"
          className="mt-2.5"
          onClick={() => setMedicaments((meds) => [...meds, emptyMed()])}
        >
          <Plus size={15} /> Ajouter un médicament
        </Button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="mt-6">
        <Button onClick={handleSubmit} disabled={!canSave || isPending}>
          <Printer size={16} /> {isPending ? "Génération…" : "Générer le PDF"}
        </Button>
      </div>
    </div>
  );
}
