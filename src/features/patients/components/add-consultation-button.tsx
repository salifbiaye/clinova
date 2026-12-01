import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AddConsultationButton({ patientId }: { patientId: string }) {
  return (
    <Link href={`/patients/${patientId}/consultations/new`}>
      <Button variant="ghost" size="sm" type="button">
        <Plus size={15} />
        <span className="hidden sm:inline">Ajouter une consultation</span>
        <span className="sm:hidden">Ajouter</span>
      </Button>
    </Link>
  );
}
