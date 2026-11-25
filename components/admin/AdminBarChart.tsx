type ChartItem = { label: string; value: number; color?: string };

export function AdminBarChart({ title, items, total, emptyLabel = "Belum ada data untuk ditampilkan." }: { title: string; items: ChartItem[]; total: number; emptyLabel?: string }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <section className="rounded-[22px] border border-[#e8e8e1] bg-white p-5 md:p-6">
      <div className="flex items-start justify-between gap-4"><h2 className="text-sm font-semibold text-forest">{title}</h2><span className="text-[0.68rem] text-muted">{total} total</span></div>
      {items.length === 0 ? <p className="mt-7 rounded-xl bg-[#f6f7f4] p-4 text-xs leading-5 text-muted">{emptyLabel}</p> : (
        <div className="mt-6 space-y-4" role="list">
          {items.map((item) => <div key={item.label} role="listitem" aria-label={`${item.label}: ${item.value}`}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs"><span className="truncate font-medium text-[#526057]">{item.label}</span><span className="shrink-0 font-semibold text-forest">{item.value}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-[#eef0eb]" role="img" aria-label={`${item.label}: ${item.value} dari ${max}`}><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(item.value === 0 ? 0 : 5, Math.round((item.value / max) * 100))}%`, backgroundColor: item.color ?? "#526f60" }} /></div>
          </div>)}
        </div>
      )}
    </section>
  );
}
