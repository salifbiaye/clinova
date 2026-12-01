"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Printer } from "lucide-react";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { PatientCombobox } from "@/features/patients/components/patient-combobox";
import { createCertificat } from "../actions";
import { CERT_TYPES, defaultCertText } from "../schema";
import { triggerDownload } from "@/lib/download";
import { toastSuccess, toastError } from "@/lib/toast";

type PatientOption = {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: Date | string | null;
  allergies: string | null;
};

export function CertificatForm({
  patients,
  initialPatientId,
}: {
  patients: PatientOption[];
  initialPatientId?: string;
}) {
  const [patientId, setPatientId] = useState(initialPatientId ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [certType, setCertType] = useState<string>(CERT_TYPES[0].id);
  const hasPeriod = certType === "arret_travail" || certType === "repos";
  const [texte, setTexte] = useState("");
  const [dateDebut, setDateDebut] = useState(() => new Date().toISOString().slice(0, 10));
  const [dateFin, setDateFin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const patient = patients.find((p) => p.id === patientId);
  const [textEdited, setTextEdited] = useState(false);

  function handlePatientChange(nextId: string) {
    setPatientId(nextId);
    const nextPatient = patients.find((p) => p.id === nextId);
    if (!textEdited && nextPatient) setTexte(defaultCertText(certType, nextPatient));
  }

  function handleTypeChange(nextType: string) {
    setCertType(nextType);
    setTextEdited(false);
    if (patient) setTexte(defaultCertText(nextType, patient));
    else setTexte("");
  }

  const canSave = patientId && texte.trim();

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      try {
        const certificat = await createCertificat({
          patientId,
          date,
          type: certType,
          texte,
          dateDebut: hasPeriod ? dateDebut : "",
          dateFin: hasPeriod ? dateFin : "",
        });
        await triggerDownload(`/api/pdf/certificat/${certificat.id}`);
        toastSuccess("Certificat généré.");
        setTexte("");
        setTextEdited(false);
        router.refresh();
      } catch {
        setError("Une erreur est survenue. Vérifiez les champs et réessayez.");
        toastError("Impossible de générer le certificat.");
      }
    });
  }

  return (
    <div className="border border-line bg-card p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Patient">
          <PatientCombobox patients={patients} value={patientId} onChange={handlePatientChange} />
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

      <div className="mt-1 grid grid-cols-1 gap-x-5 sm:grid-cols-3">
        <Field label="Type de certificat">
          <Select value={certType} onChange={(e) => handleTypeChange(e.target.value)}>
            {CERT_TYPES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>
        {hasPeriod && (
          <>
            <Field label="Du">
              <Input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} />
            </Field>
            <Field label="Au">
              <Input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} />
            </Field>
          </>
        )}
      </div>
      <Field label="Texte du certificat">
        <Textarea
          value={texte}
          onChange={(e) => {
            setTexte(e.target.value);
            setTextEdited(true);
          }}
          className="min-h-36"
        />
      </Field>

      {error && (
        <div className="mt-2 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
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
