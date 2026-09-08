import { Users, Stethoscope, FileText, Stamp, CalendarDays, type LucideIcon } from "lucide-react";

function StatCard({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4 transition-shadow duration-200 hover:shadow-sm sm:p-5">
      <Icon size={18} className="text-pine-light" />
      <div className="mt-2.5 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">{value}</div>
      <div className="mt-0.5 text-[13px] text-ink-600">{label}</div>
    </div>
  );
}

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
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      <StatCard icon={CalendarDays} value={rdvAujourdhui} label="Rendez-vous aujourd'hui" />
      <StatCard icon={Users} value={patients} label="Patients suivis" />
      <StatCard icon={Stethoscope} value={consultations} label="Consultations" />
      <StatCard icon={FileText} value={ordonnances} label="Ordonnances émises" />
      <StatCard icon={Stamp} value={certificats} label="Certificats émis" />
    </div>
  );
}
