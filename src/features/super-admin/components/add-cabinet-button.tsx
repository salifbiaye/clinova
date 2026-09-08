"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateCabinetModal } from "./create-cabinet-modal";

export function AddCabinetButton() {
  const [show, setShow] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setShow(true)} aria-label="Nouveau cabinet">
        <Plus size={15} /> <span className="hidden sm:inline">Nouveau cabinet</span>
      </Button>
      {show && <CreateCabinetModal onClose={() => setShow(false)} />}
    </>
  );
}
