/**
 * Message d'erreur lisible, en français, à afficher à l'utilisateur (bandeau ou toast).
 *
 * Les erreurs levées par nos Server Actions sont déjà en français et explicites : on les garde.
 * Les erreurs techniques de Next.js / du navigateur (anglais, jargon, URL de documentation) sont
 * remplacées par une phrase claire.
 */
export function userMessage(error: unknown, fallback = "Une erreur est survenue. Réessayez."): string {
  const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (!raw) return fallback;

  if (/body exceeded/i.test(raw)) return "Le fichier est trop volumineux pour être envoyé. Choisissez un fichier de 10 Mo maximum.";
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(raw))
    return "Connexion impossible. Vérifiez votre réseau, puis réessayez.";
  if (/unauthorized|forbidden|not authorized/i.test(raw)) return "Vous n'avez pas l'autorisation d'effectuer cette action.";
  // En production Next.js masque le message des erreurs serveur derrière un texte générique en anglais.
  if (/server components render|digest|unexpected response|an error occurred/i.test(raw)) return fallback;

  // Message technique en anglais (Prisma, réseau, bibliothèques…) : on ne l'affiche pas tel quel.
  if (/\b(the|is|was|are|failed|failure|error|exceeded|cannot|can't|invalid|not found|constraint|unique|timeout|timed out|undefined|null)\b/i.test(raw))
    return fallback;

  return raw;
}
