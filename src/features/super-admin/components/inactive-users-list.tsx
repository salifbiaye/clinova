import { Empty } from "@/components/ui/empty";
import { RoleBadge } from "@/components/ui/badge";
import { Avatar, initials } from "@/components/ui/avatar";
import { DataList, DataRow } from "@/components/ui/data-list";
import { fmtDate } from "@/lib/format";

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_120px_150px]";

type InactiveUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  cabinet: { nom: string } | null;
  lastSeen: Date | null;
};

export function InactiveUsersList({ users }: { users: InactiveUser[] }) {
  if (users.length === 0) {
    return <Empty title="Aucun utilisateur inactif" note="Tous les comptes se sont connectés récemment." />;
  }

  return (
    <DataList cols={COLS} headers={["Utilisateur", "Cabinet", "Rôle", "Dernière connexion"]}>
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
            </div>
          </div>
          <div className="hidden truncate text-ink-700 sm:block">{u.cabinet?.nom ?? "—"}</div>
          <div className="hidden sm:block">
            <RoleBadge role={u.role} />
          </div>
          <div className="text-[12px] text-ink-600 sm:text-[13px]">
            {u.lastSeen ? fmtDate(u.lastSeen) : "Jamais connecté"}
          </div>
        </DataRow>
      ))}
    </DataList>
  );
}
