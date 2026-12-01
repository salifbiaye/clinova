"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { DataList, DataRow } from "@/components/ui/data-list";
import { toastSuccess, toastError } from "@/lib/toast";
import { deleteUser } from "../actions";

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_150px_88px]";

type UserRow = { id: string; name: string; email: string; role: string; image?: string | null };

export function UsersList({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  return (
    <DataList cols={COLS} headers={["Utilisateur", "Rôle", ""]}>
      {users.map((u) => (
        <UserRowItem key={u.id} user={u} isSelf={u.id === currentUserId} />
      ))}
    </DataList>
  );
}

function UserRowItem({ user, isSelf }: { user: UserRow; isSelf: boolean }) {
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
    <DataRow cols={COLS}>
      <div className="flex min-w-0 items-center gap-3">
        <Avatar
          label={initials(user.name.split(" ").slice(-1)[0] ?? "", user.name.split(" ")[0] ?? "")}
          src={user.image}
          size="sm"
        />
        <div className="min-w-0">
          <div className="truncate font-semibold">{user.name}</div>
          <div className="truncate text-[12.5px] text-ink-600">{user.email}</div>
        </div>
      </div>
      <div className="hidden items-center gap-2 sm:flex">
        <RoleBadge role={user.role} />
        {isSelf && <span className="text-[12px] text-ink-600">(vous)</span>}
      </div>
      <div className="flex items-center justify-end gap-1">
        <Link
          href={`/settings/users/${user.id}/edit`}
          aria-label="Modifier"
          title="Modifier"
          className="cursor-pointer rounded-full p-2 text-ink-600 transition-colors duration-200 hover:bg-paper-dim hover:text-ink-900"
        >
          <Pencil size={15} />
        </Link>
        {!isSelf && (
          <button
            onClick={() => setShowDelete(true)}
            aria-label="Supprimer"
            title="Supprimer cet utilisateur"
            className="cursor-pointer rounded-full p-2 text-ink-600 transition-colors duration-200 hover:bg-danger-soft hover:text-danger"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
      {showDelete && (
        <Modal title="Supprimer cet utilisateur" onClose={() => setShowDelete(false)}>
          <p className="text-sm text-ink-700">
            Supprimer définitivement le compte de <strong>{user.name}</strong> ({user.email}) ?
            Cette action est irréversible.
          </p>
          {error && (
            <div className="mt-3 border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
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
    </DataRow>
  );
}
