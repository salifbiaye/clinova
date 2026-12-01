import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "./search-bar";

export function PatientsToolbar() {
  return (
    <div className="flex gap-2.5">
      <SearchBar placeholder="Rechercher un nom, un prénom ou un téléphone…" />
      <Link href="/patients/new">
        <Button>
          <Plus size={16} /> <span className="hidden sm:inline">Nouveau patient</span>
        </Button>
      </Link>
    </div>
  );
}
