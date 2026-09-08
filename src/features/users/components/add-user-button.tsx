"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateUserModal } from "./create-user-modal";

export function AddUserButton() {
  const [show, setShow] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setShow(true)} aria-label="Nouvel utilisateur">
        <Plus size={15} /> <span className="hidden sm:inline">Nouvel utilisateur</span>
      </Button>
      {show && <CreateUserModal onClose={() => setShow(false)} />}
    </>
  );
}
