"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Clock, DoorClosed, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Field, Textarea } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { authClient } from "@/lib/auth-client";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { fmtDate } from "@/lib/format";
import { cancelCabinetClosure, deleteMyAccount, requestCabinetClosure } from "../actions";

type Demande = { statut: "EN_ATTENTE" | "REFUSEE"; motif: string; reponse: string | null; createdAt: Date; traiteeLe: Date | null } | null;

/**
 * Zone sensible de « Mon compte » :
 *  - secrétaire : supprimer son propre compte (mot de passe exigé) ;
 *  - médecin : demander la fermeture du cabinet au super administrateur (rien n'est effacé tout de suite).
 */
export function AccountDangerZone({ role, demande }: { role: string; demande: Demande }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [motif, setMotif] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (role !== "SECRETAIRE" && role !== "MEDECIN") return null;
  const isMedecin = role === "MEDECIN";
  const pending = demande?.statut === "EN_ATTENTE";

  function submit() {
    startTransition(async () => {
      try {
        if (isMedecin) {
          await requestCabinetClosure(motif, password);
          toastSuccess("Demande envoyée à l'administrateur de la plateforme.");
          setOpen(false);
          router.refresh();
        } else {
          await deleteMyAccount(password);
          await authClient.signOut().catch(() => {});
          localStorage.removeItem("rememberedEmail");
          router.push("/login");
          router.refresh();
        }
      } catch (e) {
        toastError(userMessage(e, "L'opération a échoué. Réessayez."));
      }
    });
  }

  function cancel() {
    startTransition(async () => {
      try {
        await cancelCabinetClosure();
        toastSuccess("Demande de fermeture annulée.");
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "L'annulation a échoué. Réessayez."));
      }
    });
  }

  return (
    <section id="zone-sensible" className="scroll-mt-24 border border-danger-line bg-card">
      <div className="border-b border-danger-line bg-danger-soft px-5 py-3 text-[12px] font-semibold uppercase tracking-wider text-danger">
        Zone sensible
      </div>
      <div className="px-5 py-5">
        {isMedecin ? (
          <>
            <div className="font-semibold text-ink-900">Fermer mon cabinet</div>
            <p className="mt-1 text-sm text-ink-600">
              Votre compte porte tout le cabinet (secrétaires, patientes, dossiers). La fermeture est donc une demande
              adressée à l&apos;administrateur de la plateforme, qui la traite.
            </p>
            {pending && demande && (
              <div className="mt-4 flex gap-3 border border-amber/40 bg-amber-soft px-3.5 py-3 text-sm text-amber">
                <Clock size={17} className="mt-0.5 shrink-0" />
                <div>
                  <strong>Demande en attente</strong> depuis le {fmtDate(demande.createdAt)}.
                  <div className="mt-1 text-ink-700">« {demande.motif} »</div>
                </div>
              </div>
            )}
            {demande?.statut === "REFUSEE" && (
              <div className="mt-4 flex gap-3 border border-line bg-paper-dim px-3.5 py-3 text-sm text-ink-700">
                <XCircle size={17} className="mt-0.5 shrink-0 text-ink-600" />
                <div>
                  Votre dernière demande a été refusée{demande.traiteeLe ? ` le ${fmtDate(demande.traiteeLe)}` : ""}.
                  {demande.reponse && <div className="mt-1">Réponse : « {demande.reponse} »</div>}
                </div>
              </div>
            )}
            <div className="mt-4">
              {pending ? (
                <Button variant="ghost" type="button" onClick={cancel} disabled={isPending}>
                  <XCircle size={16} /> Annuler ma demande
                </Button>
              ) : (
                <Button variant="danger" type="button" onClick={() => setOpen(true)}>
                  <DoorClosed size={16} /> Demander la fermeture
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="font-semibold text-ink-900">Supprimer mon compte</div>
            <p className="mt-1 text-sm text-ink-600">
              Vous ne pourrez plus vous connecter. Les dossiers et documents que vous avez saisis restent dans le cabinet.
            </p>
            <div className="mt-4">
              <Button variant="danger" type="button" onClick={() => setOpen(true)}>
                <Trash2 size={16} /> Supprimer mon compte
              </Button>
            </div>
          </>
        )}
      </div>

      {open && (
        <Modal title={isMedecin ? "Demander la fermeture du cabinet" : "Supprimer mon compte"} onClose={() => setOpen(false)}>
          <div className="flex gap-3 border border-danger-line bg-danger-soft px-3.5 py-3 text-sm text-danger">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <div>
              {isMedecin ? (
                <>
                  <strong>Si l&apos;administrateur accepte, tout sera effacé définitivement :</strong> les comptes du
                  cabinet, les patientes, les grossesses, consultations, ordonnances, certificats et pièces jointes.
                  Pensez à récupérer ce dont vous avez besoin avant.
                </>
              ) : (
                <>
                  <strong>Action irréversible.</strong> Votre compte sera supprimé immédiatement et vous serez
                  déconnecté(e).
                </>
              )}
            </div>
          </div>
          {isMedecin && (
            <Field label="Raison de la fermeture *" className="mt-4">
              <Textarea
                value={motif}
                onChange={(e) => setMotif(e.target.value)}
                maxLength={1000}
                placeholder="Ex. : cessation d'activité, déménagement…"
                className="min-h-24"
              />
            </Field>
          )}
          <Field label="Votre mot de passe *" className={isMedecin ? "" : "mt-4"} hint="Pour confirmer qu'il s'agit bien de vous.">
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </Field>
          <div className="mt-2 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)} disabled={isPending}>
              Annuler
            </Button>
            <Button
              variant="danger"
              type="button"
              onClick={submit}
              disabled={isPending || !password || (isMedecin && motif.trim().length < 5)}
            >
              {isMedecin ? <DoorClosed size={16} /> : <Trash2 size={16} />}
              {isPending ? "Envoi…" : isMedecin ? "Envoyer la demande" : "Supprimer définitivement"}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
