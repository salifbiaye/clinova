"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Building2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { deleteUserAsAdmin } from "../actions";

/**
 * Action de la liste globale des utilisateurs : suppression d'un compte (avec avertissement).
 * Pour un médecin, on renvoie vers la page de son cabinet (le compte suit le cabinet).
 */
export function AdminUserActions({
  user,
}: {
  user: { id: string; name: string; email: string; role: string; cabinet: { id: string; nom: string } | null };
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (user.role === "SUPER_ADMIN") return null;

  if (user.role === "MEDECIN" && user.cabinet) {
    return (
      <Link
        href={`/super-admin/cabinets/${user.cabinet.id}/edit`}
        title="Gérer le cabinet (modifier, suspendre, supprimer)"
        aria-label="Gérer le cabinet"
        className="flex h-9 w-9 items-center justify-center rounded-full text-ink-600 transition-colors duration-200 hover:bg-paper-dim hover:text-ink-900"
      >
        <Building2 size={15} />
      </Link>
    );
  }

  function confirmDelete() {
    startTransition(async () => {
      try {
        await deleteUserAsAdmin(user.id);
        toastSuccess("Compte supprimé.");
        setOpen(false);
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "La suppression a échoué. Réessayez."));
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Supprimer ce compte"
        aria-label={`Supprimer le compte de ${user.name}`}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-ink-600 transition-colors duration-200 hover:bg-danger-soft hover:text-danger"
      >
        <Trash2 size={15} />
      </button>
      {open && (
        <Modal title="Supprimer ce compte" onClose={() => setOpen(false)}>
          <div className="flex gap-3 border border-danger-line bg-danger-soft px-3.5 py-3 text-sm text-danger">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" />
            <div>
              <strong>Action irréversible.</strong> {user.name} ({user.email}) ne pourra plus se connecter et son compte
              sera effacé. Les dossiers et documents qu&apos;elle a saisis restent dans le cabinet
              {user.cabinet ? <> « {user.cabinet.nom} »</> : null}.
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)} disabled={isPending}>
              Annuler
            </Button>
            <Button variant="danger" type="button" onClick={confirmDelete} disabled={isPending}>
              <Trash2 size={16} /> {isPending ? "Suppression…" : "Supprimer le compte"}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
