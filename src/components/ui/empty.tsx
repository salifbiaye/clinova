export function Empty({ title, note }: { title: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-5 py-8 text-center text-ink-600">
      <div className="font-display text-[15px] text-ink-900">{title}</div>
      {note && <div className="mt-1 text-sm">{note}</div>}
    </div>
  );
}
