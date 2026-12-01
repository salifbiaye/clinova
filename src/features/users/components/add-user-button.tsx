import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AddUserButton() {
  return (
    <Link href="/settings/users/new">
      <Button size="sm" type="button" aria-label="Nouvelle secrétaire">
        <Plus size={15} /> <span className="hidden sm:inline">Nouvelle secrétaire</span>
      </Button>
    </Link>
  );
}
