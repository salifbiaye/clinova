import { type ComponentProps } from "react";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "ghost" | "danger" | "link";
type ButtonSize = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-strong active:bg-brand-strong",
  ghost: "border border-line bg-card text-ink-900 hover:bg-paper-dim",
  danger: "border border-danger-line bg-danger-soft text-danger hover:bg-danger-line",
  link: "text-ink-600 hover:text-ink-900 gap-1",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 text-[13px]",
  md: "min-h-11 px-5 text-sm",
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
