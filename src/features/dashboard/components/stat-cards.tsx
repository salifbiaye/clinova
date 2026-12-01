import { Users, Stethoscope, FileText, Stamp, CalendarDays } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";

export function StatCards({
  patients,
  consultations,
  ordonnances,
  certificats,
  rdvAujourdhui,
}: {
  patients: number;
  consultations: number;
  ordonnances: number;
  certificats: number;
  rdvAujourdhui: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
      <StatCard icon={CalendarDays} value={rdvAujourdhui} label="Rendez-vous aujourd'hui" className="col-span-2 sm:col-span-1" />
      <StatCard icon={Users} value={patients} label="Patients suivis" />
      <StatCard icon={Stethoscope} value={consultations} label="Consultations" />
      <StatCard icon={FileText} value={ordonnances} label="Ordonnances émises" />
      <StatCard icon={Stamp} value={certificats} label="Certificats émis" />
    </div>
  );
}
