"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toastSuccess, toastError } from "@/lib/toast";
import { PatientFormModal } from "./patient-form-modal";
import { softDeletePatient } from "../actions";
import type { PatientRecord } from "../schema";

export function PatientDetailActions({
  patient,
  canDelete,
}: {
  patient: PatientRecord;
  canDelete: boolean;
}) {
  const [showEdit, setShowEdit] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleDelete() {
    if (!confirm(`Supprimer définitivement le dossier de ${patient.prenom} ${patient.nom} ?`)) return;
    startTransition(async () => {
      try {
        await softDeletePatient(patient.id);
        toastSuccess("Patient supprimé.");
        router.push("/patients");
      } catch {
        toastError("Impossible de supprimer ce patient.");
      }
    });
  }

  return (
    <div className="flex gap-2">
      <Button variant="ghost" onClick={() => setShowEdit(true)}>
        Modifier
      </Button>
      {canDelete && (
        <Button variant="danger" onClick={handleDelete} disabled={isPending} aria-label="Supprimer">
          <Trash2 size={15} />
        </Button>
      )}
      {showEdit && <PatientFormModal initial={patient} onClose={() => setShowEdit(false)} />}
    </div>
  );
}
