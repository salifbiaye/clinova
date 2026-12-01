"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { AvatarUploadField } from "@/components/ui/avatar-upload-field";
import { initials } from "@/components/ui/avatar";
import { authClient } from "@/lib/auth-client";
import { toastSuccess, toastError } from "@/lib/toast";
import { userMessage } from "@/lib/error-message";
import { updateUserProfile } from "../actions";

const BACK_HREF = "/settings?tab=utilisateurs";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Modification d'un utilisateur du cabinet en pleine page. Obligatoires : nom et email valide. */
export function UserEditForm({ user }: { user: { id: string; name: string; email: string; image?: string | null } }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [image, setImage] = useState<string | null>(user.image ?? null);
  const [attempted, setAttempted] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const errors: Record<string, string> = {};
  if (attempted) {
    if (!name.trim()) errors.name = "Le nom est requis.";
    if (!email.trim()) errors.email = "L'email est requis.";
    else if (!EMAIL_RE.test(email.trim())) errors.email = "Adresse email invalide.";
  }

  function handleSave() {
    setAttempted(true);
    if (!name.trim() || !EMAIL_RE.test(email.trim())) {
      toastError("Complétez les champs obligatoires.");
      return;
    }
    startTransition(async () => {
      try {
        const result = await updateUserProfile({ userId: user.id, name, email, image });
        if (result.selfEmailChanged) {
          // Le cookie de session garde l'ancien email en cache : on force une reconnexion avec le nouvel email.
          await authClient.signOut();
          localStorage.removeItem("rememberedEmail"); // sinon le login pré-remplit l'ancien email
          router.push("/login?email-changed=1");
          router.refresh();
          return;
        }
        toastSuccess("Utilisateur modifié.");
        router.push(BACK_HREF);
        router.refresh();
      } catch (e) {
        toastError(userMessage(e, "L'opération a échoué. Vérifiez les champs et réessayez."));
      }
    });
  }

  return (
    <div>
      <div className="border border-line bg-card p-6 sm:p-8">
        <div className="mb-6">
          <AvatarUploadField
            image={image}
            onChange={setImage}
            fallbackLabel={initials(name.split(" ").slice(-1)[0] ?? "", name.split(" ")[0] ?? "")}
          />
        </div>
        <div className="grid grid-cols-1 gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Nom complet *" error={errors.name}>
            <Input value={name} aria-invalid={!!errors.name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email *" error={errors.email}>
            <Input type="email" value={email} aria-invalid={!!errors.email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" type="button" onClick={() => router.push(BACK_HREF)} disabled={isPending}>
          Annuler
        </Button>
        <Button type="button" onClick={handleSave} disabled={isPending}>
          <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );
}
