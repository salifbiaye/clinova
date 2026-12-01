import { Building2, Users, UserRound, FileText, Stamp } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";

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
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      <StatCard icon={Building2} value={cabinets} label="Cabinets" className="col-span-2 sm:col-span-1" />
      <StatCard icon={UserRound} value={users} label="Utilisateurs" />
      <StatCard icon={Users} value={patients} label="Patients suivis" />
      <StatCard icon={FileText} value={ordonnances} label="Ordonnances émises" />
      <StatCard icon={Stamp} value={certificats} label="Certificats émis" />
    </div>
  );
}
