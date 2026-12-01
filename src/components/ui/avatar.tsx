import { cn } from "@/lib/cn";

export function initials(nom: string, prenom: string) {
  return `${(prenom || "?")[0] || ""}${(nom || "?")[0] || ""}`.toUpperCase();
}

// Pastilles colorées (comme les avatars de la maquette) : la couleur est déduite des initiales,
// donc stable d'un affichage à l'autre, et ça aide à repérer une personne d'un coup d'œil en liste.
const AVATAR_COLORS = ["#6A38DC", "#1F9D6B", "#E08A2E", "#D6437C", "#3B82E8", "#0F9EB3"];

function colorFor(label: string) {
  let hash = 0;
  for (const ch of label) hash = (hash + ch.charCodeAt(0)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function Avatar({
  label,
  src,
  size = "md",
}: {
  label: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = { sm: "h-9 w-9 text-[13px]", md: "h-11 w-11 text-sm", lg: "h-14 w-14 text-lg" };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={cn("shrink-0 rounded-full object-cover", sizes[size])} />;
  }
  return (
    <div
      className={cn("flex shrink-0 items-center justify-center rounded-full font-semibold text-white", sizes[size])}
      style={{ background: colorFor(label) }}
    >
      {label}
    </div>
  );
}
