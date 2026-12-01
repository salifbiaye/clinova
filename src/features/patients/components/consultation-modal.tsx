"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Field, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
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

export function ConsultationModal({ patientId, onClose }: { patientId: string; onClose: () => void }) {
  const [motif, setMotif] = useState(MOTIFS[0]);
  const [motifAutre, setMotifAutre] = useState("");
  const [notes, setNotes] = useState("");
  const [poids, setPoids] = useState("");
  const [taille, setTaille] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const isAutre = motif === "Autre";
  const finalMotif = isAutre ? motifAutre.trim() : motif;
  const canSave = finalMotif.length > 0;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        await addConsultation(patientId, { motif: finalMotif, notes, poids, taille });
        toastSuccess("Consultation ajoutée.");
        router.refresh();
        onClose();
      } catch {
        setError("Une erreur est survenue. Réessayez.");
        toastError("Impossible d'ajouter la consultation.");
      }
    });
  }

  return (
    <Modal title="Nouvelle consultation" onClose={onClose}>
      <Field label="Motif">
        <Select value={motif} onChange={(e) => setMotif(e.target.value)}>
          {MOTIFS.map((m) => (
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
            placeholder="Ex. : renouvellement de bilan sanguin"
          />
        </Field>
      )}
      <div className="grid grid-cols-2 gap-x-4">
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
      <Field label="Notes cliniques">
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={2000}
          placeholder="Observations, examen clinique, conduite à tenir…"
          className="min-h-32"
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
    </Modal>
  );
}
