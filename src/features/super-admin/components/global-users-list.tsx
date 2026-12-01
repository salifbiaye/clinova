import { Empty } from "@/components/ui/empty";
import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";
import { DataList, DataRow } from "@/components/ui/data-list";
import { AdminUserActions } from "./admin-user-actions";

const COLS = "grid-cols-[minmax(0,1fr)_auto_auto] sm:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_130px_44px]";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  cabinet: { id: string; nom: string } | null;
};

export function GlobalUsersList({ users }: { users: UserRow[] }) {
  if (users.length === 0) return <Empty title="Aucun utilisateur pour l'instant" />;

  return (
    <DataList cols={COLS} headers={["Utilisateur", "Cabinet", "Rôle", ""]}>
      {users.map((u) => (
        <DataRow key={u.id} cols={COLS}>
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              label={initials(u.name.split(" ").slice(-1)[0] ?? "", u.name.split(" ")[0] ?? "")}
              src={u.image}
              size="sm"
            />
            <div className="min-w-0">
              <div className="truncate font-semibold">{u.name}</div>
              <div className="truncate text-[12.5px] text-ink-600">{u.email}</div>
              <div className="truncate text-[12px] text-ink-600 sm:hidden">{u.cabinet?.nom ?? "—"}</div>
            </div>
          </div>
          <div className="hidden truncate text-ink-700 sm:block">{u.cabinet?.nom ?? "—"}</div>
          <div>
            <RoleBadge role={u.role} />
          </div>
          <div className="flex justify-end">
            <AdminUserActions user={u} />
          </div>
        </DataRow>
      ))}
    </DataList>
  );
}
