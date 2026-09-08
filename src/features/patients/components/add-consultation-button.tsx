"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConsultationModal } from "./consultation-modal";

export function AddConsultationButton({ patientId }: { patientId: string }) {
  const [show, setShow] = useState(false);
  return (
    <>
      <Button variant="ghost" size="sm" onClick={() => setShow(true)}>
        <Plus size={15} /> Ajouter une consultation
      </Button>
      {show && <ConsultationModal patientId={patientId} onClose={() => setShow(false)} />}
    </>
  );
}
