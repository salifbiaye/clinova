"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { toastSuccess, toastError } from "@/lib/toast";
import { deleteUser } from "../actions";
import { EditUserModal } from "./edit-user-modal";

type UserRow = { id: string; name: string; email: string; role: string; image?: string | null };

export function UsersList({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  return (
    <div className="flex flex-col gap-2">
      {users.map((u) => (
        <UserRowItem key={u.id} user={u} isSelf={u.id === currentUserId} />
      ))}
    </div>
  );
}

function UserRowItem({ user, isSelf }: { user: UserRow; isSelf: boolean }) {
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function confirmDelete() {
    setError(null);
    startTransition(async () => {
      try {
        await deleteUser(user.id);
        toastSuccess("Utilisateur supprimé.");
        setShowDelete(false);
        router.refresh();
      } catch (e) {
        const message = e instanceof Error ? e.message : "Une erreur est survenue.";
        setError(message);
        toastError(message);
      }
    });
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex flex-1 items-center gap-3">
        <Avatar
          label={initials(user.name.split(" ").slice(-1)[0] ?? "", user.name.split(" ")[0] ?? "")}
          src={user.image}
          size="sm"
        />
        <div className="min-w-0">
          <div className="truncate text-[14px] font-semibold text-ink-900">{user.name}</div>
          <div className="truncate text-[12.5px] text-ink-600">{user.email}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowEdit(true)}
          aria-label="Modifier"
          title="Modifier le nom/email"
          className="cursor-pointer rounded-lg p-1.5 text-ink-500 transition-colors duration-200 hover:bg-paper-dim"
        >
          <Pencil size={14} />
        </button>
        {!isSelf && (
          <button
            onClick={() => setShowDelete(true)}
            aria-label="Supprimer"
            title="Supprimer cet utilisateur"
            className="cursor-pointer rounded-lg p-1.5 text-ink-500 transition-colors duration-200 hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 size={14} />
          </button>
        )}
        <RoleBadge role={user.role} />
        {isSelf && <span className="text-[12px] text-ink-500">(vous)</span>}
      </div>
      {showEdit && <EditUserModal user={user} onClose={() => setShowEdit(false)} />}
      {showDelete && (
        <Modal title="Supprimer cet utilisateur" onClose={() => setShowDelete(false)}>
          <p className="text-sm text-ink-700">
            Supprimer définitivement le compte de <strong>{user.name}</strong> ({user.email}) ?
            Cette action est irréversible.
          </p>
          {error && (
            <div className="mt-3 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
              {error}
            </div>
          )}
          <div className="mt-4 flex justify-end gap-2.5">
            <Button variant="ghost" onClick={() => setShowDelete(false)} type="button" disabled={isPending}>
              Annuler
            </Button>
            <Button variant="danger" onClick={confirmDelete} type="button" disabled={isPending}>
              <Trash2 size={16} /> {isPending ? "Suppression…" : "Supprimer"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
