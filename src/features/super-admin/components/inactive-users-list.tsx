import { Empty } from "@/components/ui/empty";
import { RoleBadge } from "@/components/ui/badge";
import { Avatar, initials } from "@/components/ui/avatar";
import { fmtDate } from "@/lib/format";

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
    <div className="flex flex-col gap-2">
      {users.map((u) => (
        <div
          key={u.id}
          className="flex flex-col gap-2 rounded-xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center sm:gap-3"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar
              label={initials(u.name.split(" ").slice(-1)[0] ?? "", u.name.split(" ")[0] ?? "")}
              src={u.image}
              size="sm"
            />
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold text-ink-900">{u.name}</div>
              <div className="truncate text-[12.5px] text-ink-600">{u.email}</div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="text-[12.5px] text-ink-500">{u.cabinet?.nom ?? "—"}</span>
            <RoleBadge role={u.role} />
            <span className="text-[12px] text-ink-400">
              {u.lastSeen ? `Vu le ${fmtDate(u.lastSeen)}` : "Jamais connecté"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
