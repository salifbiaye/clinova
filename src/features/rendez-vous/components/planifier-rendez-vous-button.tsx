import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * "Planifier" depuis la fiche d'un patient : ouvre le formulaire de rendez-vous avec le patient imposé
 * (lecture seule) ; après enregistrement, on revient sur l'onglet Rendez-vous de sa fiche.
 */
export function PlanifierRendezVousButton({ patientId }: { patientId: string }) {
  return (
    <Link href={`/agenda/new?patient=${patientId}`}>
      <Button variant="ghost" size="sm" type="button">
        <CalendarDays size={15} /> Planifier
      </Button>
    </Link>
  );
}
