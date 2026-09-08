import { type ComponentProps } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "ghost" | "danger" | "link";
type ButtonSize = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine-light";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-pine text-[#F5F1E4] hover:bg-pine-light active:bg-pine",
  ghost: "border border-line bg-transparent text-ink-700 hover:bg-paper-dim",
  danger: "border border-danger-line bg-danger-soft text-danger hover:bg-danger-line",
  link: "text-ink-600 hover:text-ink-900 gap-1 font-medium",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <button
      className={cn(base, variant !== "link" && sizes[size], variants[variant], className)}
      {...props}
    />
  );
}
