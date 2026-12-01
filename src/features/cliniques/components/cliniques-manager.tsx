"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Save, Trash2 } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Field, Input } from "@/components/ui/field";
import { DataList, DataRow } from "@/components/ui/data-list";
import { cn } from "@/lib/cn";
import { toastSuccess, toastError } from "@/lib/toast";
import { createClinique, deleteClinique, updateClinique } from "../actions";
import { CLINIQUE_COULEURS, type CliniqueRecord } from "../schema";

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_100px_88px]";

type Editing = { kind: "new" } | { kind: "edit"; clinique: CliniqueRecord } | null;

export function CliniquesManager({ cliniques }: { cliniques: CliniqueRecord[] }) {
  const [editing, setEditing] = useState<Editing>(null);
  const [toDelete, setToDelete] = useState<CliniqueRecord | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmDelete() {
    if (!toDelete) return;
    startTransition(async () => {
      try {
        await deleteClinique(toDelete.id);
        toastSuccess("Clinique supprimée.");
        setToDelete(null);
        router.refresh();
      } catch (e) {
        toastError(e instanceof Error ? e.message : "Suppression impossible.");
      }
    });
  }

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button size="sm" variant="ghost" type="button" onClick={() => setEditing({ kind: "new" })}>
          <Plus size={15} /> Ajouter une clinique
        </Button>
      </div>

      {cliniques.length === 0 ? (
        <Empty
          title="Aucune clinique"
          note="Ajoutez les lieux où vous consultez pour filtrer vos patients par clinique."
        />
      ) : (
        <DataList cols={COLS} headers={["Clinique", "Patients", ""]}>
          {cliniques.map((c) => (
            <DataRow key={c.id} cols={COLS}>
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.couleur }} />
                <span className="truncate font-semibold">{c.nom}</span>
              </div>
              <div className="hidden text-ink-700 sm:block">{c.patientCount}</div>
              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => setEditing({ kind: "edit", clinique: c })}
                  aria-label="Modifier"
                  title="Modifier"
                  className="cursor-pointer rounded-full p-2 text-ink-600 transition-colors duration-200 hover:bg-paper-dim hover:text-ink-900"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setToDelete(c)}
                  aria-label="Supprimer"
                  title="Supprimer"
                  className="cursor-pointer rounded-full p-2 text-ink-600 transition-colors duration-200 hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </DataRow>
          ))}
        </DataList>
      )}

      {editing && (
        <CliniqueSheet
          initial={editing.kind === "edit" ? editing.clinique : undefined}
          onClose={() => setEditing(null)}
        />
      )}

      {toDelete && (
        <Modal title="Supprimer cette clinique" onClose={() => setToDelete(null)}>
          <p className="text-sm text-ink-700">
            Supprimer <strong>{toDelete.nom}</strong> ? Ses {toDelete.patientCount} patient(s) ne sont pas supprimés,
            ils redeviennent simplement sans clinique.
          </p>
          <div className="mt-4 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setToDelete(null)} disabled={isPending}>
              Annuler
            </Button>
            <Button variant="danger" type="button" onClick={confirmDelete} disabled={isPending}>
              <Trash2 size={15} /> {isPending ? "Suppression…" : "Supprimer"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function CliniqueSheet({ initial, onClose }: { initial?: CliniqueRecord; onClose: () => void }) {
  const [nom, setNom] = useState(initial?.nom ?? "");
  const [couleur, setCouleur] = useState<string>(initial?.couleur ?? CLINIQUE_COULEURS[0]);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSave() {
    startTransition(async () => {
      try {
        if (initial) await updateClinique(initial.id, { nom, couleur });
        else await createClinique({ nom, couleur });
        toastSuccess(initial ? "Clinique modifiée." : "Clinique ajoutée.");
        router.refresh();
        onClose();
      } catch (e) {
        toastError(e instanceof Error ? e.message : "Impossible d'enregistrer la clinique.");
      }
    });
  }

  return (
    <Sheet title={initial ? "Modifier la clinique" : "Nouvelle clinique"} onClose={onClose}>
      <Field label="Nom de la clinique">
        <Input value={nom} maxLength={60} onChange={(e) => setNom(e.target.value)} placeholder="Ex. : Clinique Raby" />
      </Field>
      <div className="mb-1 text-xs font-medium text-ink-600">Couleur</div>
      <div className="flex flex-wrap gap-2.5">
        {CLINIQUE_COULEURS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCouleur(c)}
            aria-label={`Couleur ${c}`}
            aria-pressed={couleur === c}
            className={cn(
              "h-8 w-8 cursor-pointer rounded-full border-2 transition-transform duration-150",
              couleur === c ? "scale-110 border-ink-900" : "border-transparent"
            )}
            style={{ background: c }}
          />
        ))}
      </div>
      <div className="mt-6 flex justify-end gap-2.5">
        <Button variant="ghost" type="button" onClick={onClose}>
          Annuler
        </Button>
        <Button type="button" onClick={handleSave} disabled={!nom.trim() || isPending}>
          <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </Sheet>
  );
}
