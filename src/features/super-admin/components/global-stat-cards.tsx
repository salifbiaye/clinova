import { Building2, Users, UserRound, FileText, Stamp, type LucideIcon } from "lucide-react";

function StatCard({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4 transition-shadow duration-200 hover:shadow-sm sm:p-5">
      <Icon size={18} className="text-pine-light" />
      <div className="mt-2.5 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">{value}</div>
      <div className="mt-0.5 text-[13px] text-ink-600">{label}</div>
    </div>
  );
}

export function GlobalStatCards({
  cabinets,
  users,
  patients,
  ordonnances,
  certificats,
}: {
  cabinets: number;
  users: number;
  patients: number;
  ordonnances: number;
  certificats: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <StatCard icon={Building2} value={cabinets} label="Cabinets" />
      <StatCard icon={UserRound} value={users} label="Utilisateurs" />
      <StatCard icon={Users} value={patients} label="Patients suivis" />
      <StatCard icon={FileText} value={ordonnances} label="Ordonnances émises" />
      <StatCard icon={Stamp} value={certificats} label="Certificats émis" />
    </div>
  );
}
