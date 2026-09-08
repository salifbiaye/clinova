"use client";

import { useState, useTransition } from "react";
import { KeyRound, Save } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toastSuccess, toastError } from "@/lib/toast";

export function ChangePasswordButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Changer le mot de passe"
        title="Changer le mot de passe"
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-ink-600 transition-colors duration-200 hover:bg-paper-dim"
      >
        <KeyRound size={17} />
      </button>
      {open && <ChangePasswordModal onClose={() => setOpen(false)} />}
    </>
  );
}

export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  const canSave = currentPassword && newPassword.length >= 8 && newPassword === confirm;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const { error: changeError } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (changeError) {
        const message =
          changeError.status === 400 ? "Mot de passe actuel incorrect." : "Une erreur est survenue. Réessayez.";
        setError(message);
        toastError(message);
        return;
      }
      setSuccess(true);
      toastSuccess("Mot de passe modifié.");
    });
  }

  return (
    <Modal title="Changer le mot de passe" onClose={onClose}>
      {success ? (
        <div className="text-sm text-ink-700">
          Mot de passe mis à jour avec succès.
          <div className="mt-4 flex justify-end">
            <Button onClick={onClose} type="button">
              Fermer
            </Button>
          </div>
        </div>
      ) : (
        <>
          <Field label="Mot de passe actuel">
            <PasswordInput
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </Field>
          <Field label="Nouveau mot de passe" hint="8 caractères minimum.">
            <PasswordInput
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>
          <Field label="Confirmer le nouveau mot de passe">
            <PasswordInput
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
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
        </>
      )}
    </Modal>
  );
}
