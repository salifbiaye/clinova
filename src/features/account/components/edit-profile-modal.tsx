"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, UserCog } from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { AvatarUploadField } from "@/components/ui/avatar-upload-field";
import { initials } from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";
import { toastSuccess, toastError } from "@/lib/toast";
import { updateUserProfile } from "@/features/users/actions";

export function EditProfileButton({
  userId,
  name,
  email,
  image,
}: {
  userId: string;
  name: string;
  email: string;
  image?: string | null;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Modifier mon profil"
        title="Modifier mon profil"
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-ink-600 transition-colors duration-200 hover:bg-paper-dim"
      >
        <UserCog size={17} />
      </button>
      {open && (
        <EditProfileSheet userId={userId} name={name} email={email} image={image} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

export function EditProfileSheet({
  userId,
  name: initialName,
  email: initialEmail,
  image: initialImage,
  onClose,
}: {
  userId: string;
  name: string;
  email: string;
  image?: string | null;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [image, setImage] = useState<string | null>(initialImage ?? null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const canSave = name.trim() && email.trim();

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateUserProfile({ userId, name, email, image });
        if (result.selfEmailChanged) {
          // Le cookie de session garde l'ancien email en cache jusqu'à 5 min : on force une
          // reconnexion immédiate avec le nouvel email pour éviter toute incohérence affichée.
          await authClient.signOut();
          localStorage.removeItem("rememberedEmail");
          router.push("/login?email-changed=1");
          router.refresh();
          return;
        }
        toastSuccess("Profil mis à jour.");
        router.refresh();
        onClose();
      } catch (e) {
        const message = e instanceof Error ? e.message : "Une erreur est survenue.";
        setError(message);
        toastError(message);
      }
    });
  }

  return (
    <Sheet title="Modifier mon profil" onClose={onClose}>
      <div className="mb-4">
        <AvatarUploadField
          image={image}
          onChange={setImage}
          fallbackLabel={initials(name.split(" ").slice(-1)[0] ?? "", name.split(" ")[0] ?? "")}
        />
      </div>
      <Field label="Nom complet">
        <Input value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Email">
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      {error && (
        <div className="mb-2 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      <div className="mt-4 flex justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose} type="button">
          Annuler
        </Button>
        <Button onClick={handleSave} disabled={!canSave || isPending} type="button">
          <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </Sheet>
  );
}
