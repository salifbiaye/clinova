"use client";

import { useRef, useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { compressImageToDataUrl } from "@/lib/compress-image";

export function AvatarUploadField({
  image,
  onChange,
  fallbackLabel,
  size = "lg",
}: {
  image: string | null;
  onChange: (dataUrl: string | null) => void;
  fallbackLabel: string;
  size?: "sm" | "md" | "lg";
}) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setBusy(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, { maxDimension: 400, maxBytes: 250_000 });
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de lire cette image.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3.5">
      <Avatar label={fallbackLabel} src={image} size={size} />
      <div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} /> {busy ? "Traitement…" : image ? "Changer" : "Ajouter une photo"}
          </Button>
          {image && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
              <Trash2 size={14} /> Retirer
            </Button>
          )}
        </div>
        {error && <div className="mt-1.5 text-xs text-danger">{error}</div>}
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
    </div>
  );
}
