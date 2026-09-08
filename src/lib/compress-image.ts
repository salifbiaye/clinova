const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"];

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("invalid image"));
    img.src = src;
  });
}

function dataUrlByteSize(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  return Math.round((base64.length * 3) / 4);
}

/**
 * Redimensionne et recompresse une image côté client jusqu'à tenir sous maxBytes, au lieu de
 * rejeter les photos de téléphone (plusieurs Mo) : l'utilisateur n'a jamais besoin de réduire
 * l'image lui-même avant de l'importer.
 */
export async function compressImageToDataUrl(
  file: File,
  { maxDimension = 600, maxBytes = 300_000 }: { maxDimension?: number; maxBytes?: number } = {}
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Format non supporté (PNG, JPEG ou WebP attendu).");
  }

  const original = await readAsDataUrl(file);
  const img = await loadImage(original);
  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Rendu impossible sur ce navigateur.");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  let quality = 0.9;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrlByteSize(dataUrl) > maxBytes && quality > 0.3) {
    quality -= 0.15;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }
  if (dataUrlByteSize(dataUrl) > maxBytes) {
    throw new Error("Cette image reste trop lourde même après compression. Essayez une autre photo.");
  }
  return dataUrl;
}
