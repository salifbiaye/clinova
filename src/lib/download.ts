/**
 * Déclenche un téléchargement natif sans jamais faire naviguer la page (via un blob: local, pas
 * l'URL réseau directement) : un <a href="/api/...">, même avec Content-Disposition: attachment,
 * reste une navigation pour le navigateur — en PWA installée (pas de barre d'adresse, pas
 * d'onglets), ça peut laisser l'utilisateur bloqué sur un écran de téléchargement sans moyen de
 * revenir dans l'app. Un blob: URL créé en mémoire n'est jamais une navigation.
 */
export async function triggerDownload(url: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Téléchargement impossible.");

  const disposition = res.headers.get("Content-Disposition") ?? "";
  const match = disposition.match(/filename="([^"]+)"/);
  const filename = match?.[1] ?? "document.pdf";

  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 10_000);
}
