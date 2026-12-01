import { ChevronRight } from "lucide-react";
import { Avatar, initials } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DataList, DataRow } from "@/components/ui/data-list";
import { age } from "@/lib/format";

const COLS = "grid-cols-1 sm:grid-cols-[minmax(0,2.4fr)_minmax(0,1.3fr)_72px_80px_20px]";
const COLS_CLINIQUE =
  "grid-cols-1 sm:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_72px_80px_minmax(0,1.3fr)_20px]";

type PatientRowData = {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: Date | null;
  telephone?: string | null;
  groupeSanguin?: string | null;
  avatarImage?: string | null;
  clinique?: { nom: string; couleur: string } | null;
  _count?: { consultations: number };
};

export function PatientTable({
  patients,
  showClinique = false,
}: {
  patients: PatientRowData[];
  /** Ajoute la colonne "Clinique" (pour les cabinets qui en ont déclaré au moins une). */
  showClinique?: boolean;
}) {
  const cols = showClinique ? COLS_CLINIQUE : COLS;
  const headers = showClinique
    ? ["Patient", "Téléphone", "Âge", "Groupe", "Clinique", ""]
    : ["Patient", "Téléphone", "Âge", "Groupe", ""];
  return (
    <DataList cols={cols} headers={headers}>
      {patients.map((p) => (
        <PatientRow key={p.id} patient={p} showClinique={showClinique} />
      ))}
    </DataList>
  );
}

export function PatientRow({ patient, showClinique = false }: { patient: PatientRowData; showClinique?: boolean }) {
  const years = patient.dateNaissance ? age(patient.dateNaissance) : null;
  return (
    <DataRow href={`/patients/${patient.id}`} cols={showClinique ? COLS_CLINIQUE : COLS}>
      <div className="flex min-w-0 items-center gap-3">
        <Avatar label={initials(patient.nom, patient.prenom)} src={patient.avatarImage} size="sm" />
        <div className="min-w-0">
          <div className="truncate font-semibold">
            {patient.prenom} {patient.nom}
          </div>
          <div className="truncate text-[12px] text-ink-600 sm:hidden">
            {[years !== null ? `${years} ans` : null, patient.telephone, patient.clinique?.nom]
              .filter(Boolean)
              .join(" · ") || "—"}
          </div>
          {patient._count && (
            <div className="hidden truncate text-[12px] text-ink-600 sm:block">
              {patient._count.consultations} consultation(s)
            </div>
          )}
        </div>
      </div>
      <div className="hidden truncate text-ink-700 sm:block">{patient.telephone || "—"}</div>
      <div className="hidden text-ink-700 sm:block">{years !== null ? `${years} ans` : "—"}</div>
      <div className="hidden sm:block">
        {patient.groupeSanguin ? <Badge tone="info">{patient.groupeSanguin}</Badge> : <span className="text-ink-400">—</span>}
      </div>
      {showClinique && (
        <div className="hidden min-w-0 items-center gap-2 sm:flex">
          {patient.clinique ? (
            <>
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: patient.clinique.couleur }} />
              <span className="truncate text-ink-700">{patient.clinique.nom}</span>
            </>
          ) : (
            <span className="text-ink-400">—</span>
          )}
        </div>
      )}
      <ChevronRight size={16} className="hidden text-ink-400 sm:block" />
    </DataRow>
  );
}
