"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Paperclip, FileText, Image as ImageIcon, Download, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Modal } from "@/components/ui/modal";
import { triggerDownload } from "@/lib/download";
import { fmtBytes } from "@/lib/format";
import { toastSuccess, toastError } from "@/lib/toast";
import { uploadAttachment, deleteAttachment } from "../actions";
import { ALLOWED_ATTACHMENT_EXTENSIONS, MAX_ATTACHMENT_BYTES } from "../schema";

type Attachment = {
  id: string;
  nom: string;
  mimeType: string;
  tailleOctets: number;
  createdAt: Date;
};

export function AttachmentList({
  patientId,
  items,
  canDelete,
}: {
  patientId: string;
  items: Attachment[];
  canDelete: boolean;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, startUpload] = useTransition();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Attachment | null>(null);
  const [isDeleting, startDelete] = useTransition();

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setError("Fichier trop volumineux (10 Mo maximum).");
      return;
    }
    const formData = new FormData();
    formData.set("file", file);
    startUpload(async () => {
      try {
        await uploadAttachment(patientId, formData);
        toastSuccess("Pièce jointe ajoutée.");
        router.refresh();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Échec de l'envoi. Réessayez.";
        setError(message);
        toastError(message);
      }
    });
  }

  async function handleDownload(a: Attachment) {
    setDownloadingId(a.id);
    try {
      await triggerDownload(`/api/attachments/${a.id}`);
    } catch {
      setError("Téléchargement impossible.");
    } finally {
      setDownloadingId(null);
    }
  }

  function handleConfirmDelete() {
    if (!toDelete) return;
    startDelete(async () => {
      try {
        await deleteAttachment(toDelete.id);
        toastSuccess("Pièce jointe supprimée.");
        setToDelete(null);
        router.refresh();
      } catch {
        setError("Suppression impossible.");
        toastError("Suppression impossible.");
      }
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_ATTACHMENT_EXTENSIONS}
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          variant="ghost"
          size="sm"
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={15} /> {isUploading ? "Envoi…" : "Ajouter un fichier"}
        </Button>
      </div>

      {error && (
        <div className="mt-2.5 rounded-lg border border-danger-line bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="mt-3">
        {items.length === 0 ? (
          <Empty title="Aucune pièce jointe" note="PDF ou image, 10 Mo maximum par fichier." />
        ) : (
          <div className="flex flex-col gap-2">
            {items.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-paper-dim text-ink-500">
                  {a.mimeType === "application/pdf" ? (
                    <FileText size={16} />
                  ) : (
                    <ImageIcon size={16} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-medium text-ink-900">{a.nom}</div>
                  <div className="text-xs text-ink-500">{fmtBytes(a.tailleOctets)}</div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  aria-label="Télécharger"
                  disabled={downloadingId === a.id}
                  onClick={() => handleDownload(a)}
                >
                  <Download size={14} />
                </Button>
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    type="button"
                    aria-label="Supprimer"
                    onClick={() => setToDelete(a)}
                  >
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {toDelete && (
        <Modal title="Supprimer la pièce jointe" onClose={() => setToDelete(null)}>
          <p className="text-sm text-ink-700">
            <Paperclip size={14} className="mr-1 inline-block text-ink-400" />
            Supprimer définitivement « {toDelete.nom} » ? Cette action est irréversible.
          </p>
          <div className="mt-4 flex justify-end gap-2.5">
            <Button variant="ghost" type="button" onClick={() => setToDelete(null)}>
              Annuler
            </Button>
            <Button variant="danger" type="button" disabled={isDeleting} onClick={handleConfirmDelete}>
              {isDeleting ? "Suppression…" : "Supprimer"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
