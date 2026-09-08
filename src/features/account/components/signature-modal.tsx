"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { PenLine, Save, Trash2, Upload } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { compressImageToDataUrl } from "@/lib/compress-image";
import { toastSuccess, toastError } from "@/lib/toast";
import { updateSignature, getMySignature } from "../actions";

const MAX_FILE_BYTES = 300_000;
const MAX_DIMENSION = 600; // px — largement suffisant pour une signature imprimée en petit sur un PDF

export function SignatureButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Ma signature et cachet"
        title="Ma signature et cachet"
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-ink-600 transition-colors duration-200 hover:bg-paper-dim"
      >
        <PenLine size={17} />
      </button>
      {open && <SignatureModal onClose={() => setOpen(false)} />}
    </>
  );
}

export function SignatureModal({ onClose }: { onClose: () => void }) {
  const [image, setImage] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    startTransition(async () => {
      const current = await getMySignature();
      setImage(current);
      setLoaded(true);
    });
  }, [startTransition]);

  async function handleFile(file: File) {
    setError(null);
    setSaved(false);
    try {
      const dataUrl = await compressImageToDataUrl(file, {
        maxDimension: MAX_DIMENSION,
        maxBytes: MAX_FILE_BYTES,
      });
      setImage(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de lire cette image. Essayez un autre fichier.");
    }
  }

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        await updateSignature({ image });
        setSaved(true);
        toastSuccess("Signature enregistrée.");
      } catch (e) {
        const message = e instanceof Error ? e.message : "Une erreur est survenue.";
        setError(message);
        toastError(message);
      }
    });
  }

  return (
    <Modal title="Ma signature et cachet" onClose={onClose}>
      <p className="mb-3 text-xs text-ink-500">
        Ce scan (signature + cachet) est imprimé automatiquement en bas de vos ordonnances et
        certificats. Sans image, la place reste vide pour une signature manuscrite après impression.
      </p>

      {loaded && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line bg-paper-dim px-4 py-6">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="Signature et cachet" className="max-h-28 max-w-full" />
          ) : (
            <div className="text-sm text-ink-500">Aucune signature enregistrée</div>
          )}
          <div className="flex gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} /> {image ? "Remplacer" : "Choisir une image"}
            </Button>
            {image && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setImage(null);
                  setSaved(false);
                }}
              >
                <Trash2 size={14} /> Retirer
              </Button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      {saved && <div className="mt-3 text-sm font-medium text-pine-light">Enregistré ✓</div>}

      <div className="mt-4 flex justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose} type="button">
          Fermer
        </Button>
        <Button onClick={handleSave} disabled={isPending || !loaded} type="button">
          <Save size={16} /> {isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </div>
    </Modal>
  );
}
