"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Field, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PatientCombobox } from "@/features/patients/components/patient-combobox";
import { toastSuccess, toastError } from "@/lib/toast";
import { createRendezVous, updateRendezVous } from "../actions";
import { RDV_MOTIFS, RDV_DUREES } from "../schema";

type PatientOption = { id: string; nom: string; prenom: string };

type InitialRendezVous = {
  id: string;
  patientId: string;
  date: string;
  heure: string;
  duree: number;
  motif: string;
  notes: string;
};

export function RendezVousModal({
  patients,
  defaultDate,
  defaultPatientId,
  initial,
  onClose,
}: {
  patients: PatientOption[];
  defaultDate: string;
  /** Patient présélectionné (ex. création depuis sa fiche). */
  defaultPatientId?: string;
  initial?: InitialRendezVous;
  onClose: () => void;
}) {
  const [patientId, setPatientId] = useState(initial?.patientId ?? defaultPatientId ?? "");
  const [date, setDate] = useState(initial?.date ?? defaultDate);
  const [heure, setHeure] = useState(initial?.heure ?? "09:00");
  const [duree, setDuree] = useState(initial?.duree ?? 30);
  const isKnownMotif = initial ? RDV_MOTIFS.includes(initial.motif) : true;
  const [motif, setMotif] = useState(isKnownMotif ? (initial?.motif ?? RDV_MOTIFS[0]) : "Autre");
  const [motifAutre, setMotifAutre] = useState(isKnownMotif ? "" : (initial?.motif ?? ""));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isAutre = motif === "Autre";
  const finalMotif = isAutre ? motifAutre.trim() : motif;
  const canSave = patientId && date && heure && finalMotif.length > 0;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        const payload = { patientId, date, heure, duree, motif: finalMotif, notes };
        if (initial) {
          await updateRendezVous(initial.id, payload);
          toastSuccess("Rendez-vous modifié.");
        } else {
          await createRendezVous(payload);
          toastSuccess("Rendez-vous créé.");
        }
        router.refresh();
        onClose();
      } catch {
        setError("Une erreur est survenue. Vérifiez les champs et réessayez.");
        toastError("Impossible d'enregistrer le rendez-vous.");
      }
    });
  }

  return (
    <Sheet title={initial ? "Modifier le rendez-vous" : "Nouveau rendez-vous"} onClose={onClose}>
      <Field label="Patient">
        <PatientCombobox patients={patients} value={patientId} onChange={setPatientId} />
      </Field>
      <div className="grid grid-cols-2 gap-x-4">
        <Field label="Date">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Heure">
          <Input type="time" value={heure} onChange={(e) => setHeure(e.target.value)} />
        </Field>
      </div>
      <Field label="Durée">
        <Select value={duree} onChange={(e) => setDuree(Number(e.target.value))}>
          {RDV_DUREES.map((d) => (
            <option key={d} value={d}>
              {d} min
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Motif">
        <Select value={motif} onChange={(e) => setMotif(e.target.value)}>
          {RDV_MOTIFS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>
      </Field>
      {isAutre && (
        <Field label="Précisez le motif">
          <Input
            value={motifAutre}
            onChange={(e) => setMotifAutre(e.target.value)}
            maxLength={120}
            placeholder="Ex. : suivi post-opératoire"
          />
        </Field>
      )}
      <Field label="Notes (facultatif)">
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={500}
          placeholder="Précisions utiles pour la secrétaire ou le médecin…"
        />
      </Field>
      {error && (
        <div className="mt-3 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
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
