"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "./search-bar";
import { PatientFormModal } from "./patient-form-modal";

export function PatientsToolbar() {
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="flex gap-2.5">
      <SearchBar placeholder="Rechercher un patient…" />
      <Button onClick={() => setShowAdd(true)}>
        <Plus size={16} /> <span className="hidden sm:inline">Ajouter</span>
      </Button>
      {showAdd && <PatientFormModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
