"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, PlayCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, Input } from "@/components/ui/field";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { deleteCabinet, setCabinetSuspended } from "../actions";

/**
 * Actions sensibles sur un cabinet : suspendre / réactiver (réversible, données conservées) et
 * supprimer définitivement (le nom du cabinet doit être retapé pour confirmer).
 */
export function CabinetDangerZone({
  cabinet,
}: {
  cabinet: { id: string; nom: string; suspendu: boolean; users: number; patients: number };
}) {
  const [dialog, setDialog] = useState<"suspend" | "delete" | null>(null);
  const [confirm, setConfirm] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function toggleSuspension() {
    startTransition(async () => {
      try {
        await setCabinetSuspended(cabinet.id, !cabinet.suspendu);
        toastSuccess(cabinet.suspendu ? "Cabinet réactivé." : "Cabinet suspendu : ses comptes sont déconnectés.");
        setDialog(null);
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "L'opération a échoué. Réessayez."));
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteCabinet(cabinet.id, confirm);
        toastSuccess("Cabinet supprimé définitivement.");
        router.push("/super-admin/cabinets");
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "La suppression a échoué. Réessayez."));
      }
    });
  }

  return (
    <section id="zone-sensible" className="mt-10 scroll-mt-24 border border-danger-line bg-card">
      <div className="border-b border-danger-line bg-danger-soft px-6 py-3 text-[13px] font-semibold uppercase tracking-wider text-danger">
        Zone sensible
      </div>
      <div className="divide-y divide-line">
        <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-semibold text-ink-900">
              {cabinet.suspendu ? "Réactiver le cabinet" : "Suspendre le cabinet"}
            </div>
            <p className="mt-1 max-w-xl text-sm text-ink-600">
              {cabinet.suspendu
                ? "Les comptes du cabinet pourront de nouveau se connecter. Rien n'a été supprimé."
                : "Plus aucun compte du cabinet ne pourra se connecter, et les sessions en cours sont fermées. Toutes les données sont conservées ; réversible à tout moment."}
            </p>
          </div>
          <Button variant="ghost" type="button" onClick={() => setDialog("suspend")} className="shrink-0">
            {cabinet.suspendu ? <PlayCircle size={16} /> : <Ban size={16} />}
            {cabinet.suspendu ? "Réactiver" : "Suspendre"}
          </Button>
        </div>
        <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-semibold text-danger">Supprimer définitivement</div>
            <p className="mt-1 max-w-xl text-sm text-ink-600">
              Efface le cabinet, ses {cabinet.users} compte(s) (médecin et secrétaires), ses {cabinet.patients}{" "}
              patiente(s) et tous leurs dossiers, documents et pièces jointes. Action irréversible.
            </p>
          </div>
          <Button
            variant="danger"
            type="button"
            onClick={() => {
              setConfirm("");
              setDialog("delete");
            }}
            className="shrink-0"
          >
            <Trash2 size={16} /> Supprimer
          </Button>
        </div>
      </div>

      {dialog === "suspend" && (
        <Modal title={cabinet.suspendu ? "Réactiver le cabinet" : "Suspendre le cabinet"} onClose={() => setDialog(null)}>
          <p className="text-sm text-ink-700">
            {cabinet.suspendu
              ? <>Réactiver « <strong>{cabinet.nom}</strong> » ? Ses comptes pourront à nouveau se connecter.</>
              : <>Suspendre « <strong>{cabinet.nom}</strong> » ? Ses comptes seront déconnectés immédiatement et ne pourront plus se connecter jusqu&apos;à la réactivation.</>}
          </p>
          <div className="mt-5 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setDialog(null)} disabled={isPending}>
              Annuler
            </Button>
            <Button type="button" onClick={toggleSuspension} disabled={isPending}>
              {isPending ? "…" : cabinet.suspendu ? "Réactiver" : "Suspendre"}
            </Button>
          </div>
        </Modal>
      )}

      {dialog === "delete" && (
        <Modal title="Supprimer définitivement ce cabinet" onClose={() => setDialog(null)}>
          <div className="border border-danger-line bg-danger-soft px-3.5 py-3 text-sm text-danger">
            Tout sera effacé : comptes, patientes, grossesses, consultations, ordonnances, certificats, rendez-vous et
            pièces jointes. Il ne sera pas possible de revenir en arrière.
          </div>
          <Field label={<>Pour confirmer, tapez le nom du cabinet : <strong className="text-ink-900">{cabinet.nom}</strong></>} className="mt-4">
            <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
          </Field>
          <div className="mt-2 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setDialog(null)} disabled={isPending}>
              Annuler
            </Button>
            <Button
              variant="danger"
              type="button"
              onClick={handleDelete}
              disabled={isPending || confirm.trim() !== cabinet.nom.trim()}
            >
              <Trash2 size={16} /> {isPending ? "Suppression…" : "Supprimer définitivement"}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
