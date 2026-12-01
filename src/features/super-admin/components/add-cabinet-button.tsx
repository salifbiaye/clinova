import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AddCabinetButton() {
  return (
    <Link href="/super-admin/cabinets/new">
      <Button size="sm" type="button" aria-label="Nouveau cabinet">
        <Plus size={15} /> <span className="hidden sm:inline">Nouveau cabinet</span>
      </Button>
    </Link>
  );
}
