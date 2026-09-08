import { cn } from "@/lib/cn";

export function initials(nom: string, prenom: string) {
  return `${(prenom || "?")[0] || ""}${(nom || "?")[0] || ""}`.toUpperCase();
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
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-pine font-display text-[#F5F1E4]",
        sizes[size]
      )}
    >
      {label}
    </div>
  );
}
