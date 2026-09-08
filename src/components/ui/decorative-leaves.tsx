import { cn } from "@/lib/cn";

/** Motif décoratif de feuilles, en aplat currentColor — à positionner via className (absolute, opacity, etc.). */
export function DecorativeLeaves({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none", className)}
      aria-hidden="true"
    >
      <g fill="currentColor">
        <ellipse cx="120" cy="60" rx="26" ry="60" transform="rotate(28 120 60)" opacity="0.9" />
        <ellipse cx="170" cy="40" rx="22" ry="52" transform="rotate(10 170 40)" opacity="0.75" />
        <ellipse cx="70" cy="45" rx="20" ry="48" transform="rotate(52 70 45)" opacity="0.6" />
        <ellipse cx="210" cy="80" rx="18" ry="44" transform="rotate(-8 210 80)" opacity="0.5" />
        <ellipse cx="35" cy="90" rx="16" ry="40" transform="rotate(72 35 90)" opacity="0.4" />
        <ellipse cx="150" cy="120" rx="14" ry="34" transform="rotate(35 150 120)" opacity="0.3" />
        <ellipse cx="250" cy="40" rx="14" ry="34" transform="rotate(-20 250 40)" opacity="0.3" />
      </g>
    </svg>
  );
}
