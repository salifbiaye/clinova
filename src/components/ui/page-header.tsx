export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      {eyebrow && (
        <div className="text-[11px] font-semibold uppercase tracking-wider text-brand-ink">{eyebrow}</div>
      )}
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900 sm:text-[26px]">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-ink-600">{subtitle}</p>}
    </div>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-base font-semibold tracking-tight text-ink-900 sm:text-lg">{children}</h2>;
}
