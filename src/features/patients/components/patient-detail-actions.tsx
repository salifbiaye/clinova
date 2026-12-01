"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toastSuccess, toastError } from "@/lib/toast";
import { softDeletePatient } from "../actions";
import type { PatientRecord } from "../schema";

export function PatientDetailActions({ patient, canDelete }: { patient: PatientRecord; canDelete: boolean }) {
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
      <Link href={`/patients/${patient.id}/edit`}>
        <Button variant="ghost">
          <Pencil size={15} /> Modifier
        </Button>
      </Link>
      {canDelete && (
        <Button variant="danger" onClick={handleDelete} disabled={isPending} aria-label="Supprimer">
          <Trash2 size={15} />
        </Button>
      )}
    </div>
  );
}
