"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Paperclip, FileText, Image as ImageIcon, Download, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { DataList, DataRow } from "@/components/ui/data-list";
import { triggerDownload } from "@/lib/download";
import { fmtBytes, fmtDate } from "@/lib/format";
import { toastSuccess, toastError } from "@/lib/toast";
import { uploadAttachment, deleteAttachment } from "../actions";
import { userMessage } from "@/lib/error-message";
import { ALLOWED_ATTACHMENT_EXTENSIONS, ALLOWED_ATTACHMENT_TYPES, MAX_ATTACHMENT_BYTES } from "../schema";

const COLS = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,2.2fr)_80px_90px_120px_96px]";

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
    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      const message = "Format non pris en charge. Envoyez un PDF ou une image (JPG, PNG ou WebP).";
      setError(message);
      toastError(message);
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      const message = `« ${file.name} » fait ${fmtBytes(file.size)} : la limite est de 10 Mo par fichier.`;
      setError(message);
      toastError(message);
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
        const message = userMessage(err, "L'envoi du fichier a échoué. Réessayez dans un instant.");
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
      const message = "Le téléchargement a échoué. Réessayez dans un instant.";
      setError(message);
      toastError(message);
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
        const message = "La suppression a échoué. Réessayez dans un instant.";
        setError(message);
        toastError(message);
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
          <DataList cols={COLS} headers={["Fichier", "Type", "Taille", "Ajouté le", ""]}>
            {items.map((a) => {
              const isPdf = a.mimeType === "application/pdf";
              return (
                <DataRow key={a.id} cols={COLS}>
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center bg-brand-soft text-brand-ink">
                      {isPdf ? <FileText size={18} /> : <ImageIcon size={18} />}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{a.nom}</div>
                      <div className="text-[12px] text-ink-600 sm:hidden">
                        {fmtBytes(a.tailleOctets)} · {fmtDate(a.createdAt)}
                      </div>
                    </div>
                  </div>
                  <div className="hidden sm:block">
                    <Badge tone={isPdf ? "danger" : "info"}>{isPdf ? "PDF" : "Image"}</Badge>
                  </div>
                  <div className="hidden text-ink-700 sm:block">{fmtBytes(a.tailleOctets)}</div>
                  <div className="hidden font-mono text-[12.5px] text-ink-700 sm:block">{fmtDate(a.createdAt)}</div>
                  <div className="flex items-center justify-end gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      type="button"
                      aria-label={`Télécharger ${a.nom}`}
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
                        aria-label={`Supprimer ${a.nom}`}
                        onClick={() => setToDelete(a)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    )}
                  </div>
                </DataRow>
              );
            })}
          </DataList>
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
