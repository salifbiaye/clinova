"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DoorClosed, ExternalLink, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Modal } from "@/components/ui/modal";
import { Field, Textarea } from "@/components/ui/field";
import { fmtDate } from "@/lib/format";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { refuseClosureRequest } from "../actions";

type Demande = {
  id: string;
  userName: string;
  motif: string;
  statut: "EN_ATTENTE" | "REFUSEE";
  reponse: string | null;
  createdAt: Date;
  traiteeLe: Date | null;
  cabinet: { id: string; nom: string; ville: string; _count: { patients: number; users: number } };
};

/**
 * Demandes de fermeture de cabinet. « Fermer le cabinet » ouvre sa page, où la suppression
 * définitive se fait (avec confirmation par le nom) ; « Refuser » répond au médecin.
 */
export function ClosureRequestsList({ demandes }: { demandes: Demande[] }) {
  const [refusing, setRefusing] = useState<Demande | null>(null);
  const [reponse, setReponse] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (demandes.length === 0) {
    return <Empty title="Aucune demande" note="Les demandes de fermeture envoyées par les médecins apparaîtront ici." />;
  }

  function refuse() {
    if (!refusing) return;
    startTransition(async () => {
      try {
        await refuseClosureRequest(refusing.id, reponse);
        toastSuccess("Demande refusée : le médecin verra votre réponse.");
        setRefusing(null);
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "L'opération a échoué. Réessayez."));
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {demandes.map((d) => {
        const pending = d.statut === "EN_ATTENTE";
        return (
          <article key={d.id} className="border border-line bg-card">
            <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4">
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center ${pending ? "bg-danger-soft text-danger" : "bg-paper-dim text-ink-600"}`}
                >
                  <DoorClosed size={18} />
                </span>
                <div className="min-w-0">
                  <div className="font-semibold text-ink-900">{d.cabinet.nom}</div>
                  <div className="text-[12.5px] text-ink-600">
                    {d.userName} · {d.cabinet.ville} · {d.cabinet._count.users} compte(s), {d.cabinet._count.patients}{" "}
                    patiente(s) · demandé le {fmtDate(d.createdAt)}
                  </div>
                </div>
              </div>
              <Badge tone={pending ? "warn" : "neutral"}>{pending ? "En attente" : "Refusée"}</Badge>
            </div>
            <div className="border-t border-line px-5 py-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Raison</div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-ink-900">{d.motif}</p>
              {d.reponse && (
                <p className="mt-2 text-sm text-ink-600">
                  Votre réponse{d.traiteeLe ? ` (${fmtDate(d.traiteeLe)})` : ""} : « {d.reponse} »
                </p>
              )}
            </div>
            {pending && (
              <div className="flex flex-wrap justify-end gap-2.5 border-t border-line px-5 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => {
                    setReponse("");
                    setRefusing(d);
                  }}
                >
                  <XCircle size={15} /> Refuser
                </Button>
                <Link href={`/super-admin/cabinets/${d.cabinet.id}/edit#zone-sensible`}>
                  <Button variant="danger" size="sm" type="button">
                    <ExternalLink size={15} /> Fermer le cabinet
                  </Button>
                </Link>
              </div>
            )}
          </article>
        );
      })}

      {refusing && (
        <Modal title="Refuser la demande" onClose={() => setRefusing(null)}>
          <p className="text-sm text-ink-700">
            Le cabinet « <strong>{refusing.cabinet.nom}</strong> » reste ouvert. Votre réponse s&apos;affichera dans
            l&apos;espace du médecin.
          </p>
          <Field label="Réponse au médecin (facultatif)" className="mt-4">
            <Textarea value={reponse} onChange={(e) => setReponse(e.target.value)} maxLength={500} className="min-h-24" />
          </Field>
          <div className="mt-2 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setRefusing(null)} disabled={isPending}>
              Annuler
            </Button>
            <Button type="button" onClick={refuse} disabled={isPending}>
              {isPending ? "Envoi…" : "Refuser la demande"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
