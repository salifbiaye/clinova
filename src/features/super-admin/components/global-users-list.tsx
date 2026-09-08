import { Empty } from "@/components/ui/empty";
import { Avatar, initials } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/ui/badge";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  cabinet: { nom: string } | null;
};

export function GlobalUsersList({ users }: { users: UserRow[] }) {
  if (users.length === 0) return <Empty title="Aucun utilisateur pour l'instant" />;

  return (
    <div className="flex flex-col gap-2">
      {users.map((u) => (
        <div
          key={u.id}
          className="flex flex-col gap-2 rounded-xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center sm:gap-3"
        >
          <div className="flex flex-1 items-center gap-3">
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
          </div>
        </div>
      ))}
    </div>
  );
}
