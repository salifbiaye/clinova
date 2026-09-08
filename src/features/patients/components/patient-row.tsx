import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Avatar, initials } from "@/components/ui/avatar";
import { age } from "@/lib/format";

export function PatientRow({
  patient,
}: {
  patient: {
    id: string;
    nom: string;
    prenom: string;
    dateNaissance: Date | null;
    avatarImage?: string | null;
    _count?: { consultations: number };
  };
}) {
  return (
    <Link
      href={`/patients/${patient.id}`}
      className="flex min-h-16 items-center gap-3.5 rounded-2xl border border-line bg-card px-4 py-3 transition-colors duration-200 hover:bg-paper-dim sm:gap-4 sm:px-5"
    >
      <Avatar label={initials(patient.nom, patient.prenom)} src={patient.avatarImage} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[15px] font-semibold text-ink-900">
          {patient.prenom} {patient.nom}
        </div>
        <div className="truncate text-[13px] text-ink-600">
          {patient.dateNaissance ? `${age(patient.dateNaissance)} ans` : "Âge inconnu"}
          {patient._count ? ` · ${patient._count.consultations} consultation(s)` : ""}
        </div>
      </div>
      <ArrowRight size={16} className="shrink-0 text-ink-400" />
    </Link>
  );
}
