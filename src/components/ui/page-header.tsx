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
        <div className="text-[11px] font-semibold uppercase tracking-wide text-amber">
          {eyebrow}
        </div>
      )}
      <h1 className="mt-1 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">
        {title}
      </h1>
      {subtitle && <p className="mt-1.5 text-sm text-ink-600">{subtitle}</p>}
    </div>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display text-base font-semibold text-ink-900 sm:text-lg">{children}</h2>;
}
