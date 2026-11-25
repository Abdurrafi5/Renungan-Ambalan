import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { AspirationCategory, AspirationStatus, AspirationTargetType } from "@prisma/client";
import { categoryLabels, statusLabels, targetLabels } from "@/lib/aspiration-copy";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
const categories = Object.keys(categoryLabels) as AspirationCategory[];
const targets = Object.keys(targetLabels) as AspirationTargetType[];
const statuses = Object.keys(statusLabels) as AspirationStatus[];
const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

export default async function AspirationListPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const category = categories.includes(params.category as AspirationCategory) ? (params.category as AspirationCategory) : undefined;
  const target = targets.includes(params.target as AspirationTargetType) ? (params.target as AspirationTargetType) : undefined;
  const status = statuses.includes(params.status as AspirationStatus) ? (params.status as AspirationStatus) : undefined;
  const identity = params.identity === "anonymous" ? true : params.identity === "named" ? false : undefined;
  const dateFrom = typeof params.from === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.from) ? new Date(`${params.from}T00:00:00.000Z`) : undefined;
  const dateTo = typeof params.to === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.to) ? new Date(`${params.to}T23:59:59.999Z`) : undefined;
  const pageNum = Math.max(1, Math.min(1000, Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) || 1));
  const where = {
    ...(category ? { category } : {}),
    ...(target ? { targetType: target } : {}),
    ...(status ? { status } : {}),
    ...(identity !== undefined ? { isAnonymous: identity } : {}),
    ...(dateFrom || dateTo ? { createdAt: { ...(dateFrom ? { gte: dateFrom } : {}), ...(dateTo ? { lte: dateTo } : {}) } } : {}),
    ...(q ? { OR: [{ message: { contains: q } }, { expectation: { contains: q } }, { sender: { is: { name: { contains: q } } } }] } : {}),
  };
  const [count, aspirations] = await Promise.all([
    prisma.aspiration.count({ where }),
    prisma.aspiration.findMany({ where, orderBy: { createdAt: "desc" }, take: 20, skip: (pageNum - 1) * 20, select: { id: true, isAnonymous: true, sender: { select: { name: true } }, targetType: true, targetMember: { select: { name: true } }, targetJobdesk: { select: { name: true } }, category: true, message: true, status: true, createdAt: true } }),
  ]);
  const pageCount = Math.max(1, Math.ceil(count / 20));

  return (
    <main className="mx-auto max-w-[1240px]">
      <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Peninjauan privat</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-forest">Aspirasi masuk</h1><p className="mt-2 text-sm text-muted">{count.toLocaleString("id-ID")} hasil sesuai pilihan pencarian.</p></div><span className="rounded-full bg-[#e9eee8] px-4 py-2 text-xs font-semibold text-forest">Hanya admin yang dapat melihat</span></header>

      <form action="/admin/aspirasi" className="mt-6 rounded-[22px] border border-[#e8e8e1] bg-white p-4 md:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="relative md:col-span-2 xl:col-span-2"><span className="sr-only">Cari aspirasi</span><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" /><input name="q" defaultValue={q} maxLength={100} placeholder="Cari isi, harapan, atau nama pengirim bernama…" className="h-11 w-full rounded-xl border border-[#e3e4de] bg-white pl-10 pr-3 text-sm outline-none focus:border-forest" /></label>
          <SelectFilter name="category" label="Semua kategori" value={category} entries={categories.map((key) => [key, categoryLabels[key]])} />
          <SelectFilter name="target" label="Semua tujuan" value={target} entries={targets.map((key) => [key, targetLabels[key]])} />
          <SelectFilter name="status" label="Semua status" value={status} entries={statuses.map((key) => [key, statusLabels[key]])} />
          <SelectFilter name="identity" label="Semua identitas" value={identity === undefined ? undefined : identity ? "anonymous" : "named"} entries={[["anonymous", "Anonim"], ["named", "Menggunakan nama"]]} />
          <label><span className="mb-1 block text-[0.66rem] font-semibold text-muted">Dari tanggal</span><input type="date" name="from" defaultValue={typeof params.from === "string" ? params.from : ""} className="h-11 w-full rounded-xl border border-[#e3e4de] bg-white px-3 text-xs text-[#536057]" /></label>
          <label><span className="mb-1 block text-[0.66rem] font-semibold text-muted">Sampai tanggal</span><input type="date" name="to" defaultValue={typeof params.to === "string" ? params.to : ""} className="h-11 w-full rounded-xl border border-[#e3e4de] bg-white px-3 text-xs text-[#536057]" /></label>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2"><Link href="/admin/aspirasi" className="inline-flex min-h-10 items-center rounded-full border border-[#e3e4de] px-4 text-xs font-semibold text-[#647067]">Hapus filter</Link><button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-forest px-5 text-xs font-semibold text-white"><SlidersHorizontal size={14} /> Terapkan filter</button></div>
      </form>

      <section className="mt-5 space-y-3" aria-label="Hasil aspirasi">
        {aspirations.length ? aspirations.map((item) => {
          const goal = item.targetType === "INDIVIDUAL" ? item.targetMember?.name : item.targetType === "JOBDESK" ? item.targetJobdesk?.name : targetLabels[item.targetType];
          return <Link key={item.id} href={`/admin/aspirasi/${encodeURIComponent(item.id)}`} className="group block rounded-[20px] border border-[#e8e8e1] bg-white p-5 transition hover:border-[#c1cec2] hover:shadow-[0_10px_30px_rgba(38,59,54,0.06)]">
            <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#eff2ed] px-3 py-1 text-[0.68rem] font-semibold text-forest">{categoryLabels[item.category]}</span><span className="rounded-full bg-[#f4f1eb] px-3 py-1 text-[0.68rem] font-medium text-[#776951]">{statusLabels[item.status]}</span></div><time dateTime={item.createdAt.toISOString()} className="text-[0.68rem] text-muted">{dateFmt.format(item.createdAt)}</time></div>
            <p className="mt-3 line-clamp-2 whitespace-pre-wrap text-sm leading-6 text-[#455148]">{item.message}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#f0f0eb] pt-3 text-[0.68rem] text-muted"><span>Pengirim: <b className="font-semibold text-[#526057]">{item.isAnonymous ? "Anonim" : item.sender?.name ?? "Nama tidak tersedia"}</b></span><span>Tujuan: <b className="font-semibold text-[#526057]">{goal}</b></span><span className="font-mono text-[#909890]">#{item.id.slice(-8)}</span></div>
          </Link>;
        }) : <div className="rounded-[22px] border border-dashed border-[#dfe2da] bg-white/70 px-5 py-12 text-center"><span className="mx-auto grid size-11 place-items-center rounded-full bg-[#eef2ed] text-forest"><Search size={18} /></span><h2 className="mt-4 text-sm font-semibold text-forest">Belum ada aspirasi yang cocok</h2><p className="mt-1 text-xs text-muted">Ubah kata kunci atau hapus sebagian filter.</p></div>}
      </section>
      {count > 20 && <nav aria-label="Halaman aspirasi" className="mt-5 flex items-center justify-between rounded-2xl border border-[#e8e8e1] bg-white px-4 py-3"><span className="text-xs text-muted">Halaman {pageNum} dari {pageCount}</span><div className="flex gap-2">{pageNum > 1 && <Link href={makePageUrl(params, pageNum - 1)} className="rounded-full border border-[#e2e4dc] px-4 py-2 text-xs font-semibold text-forest">Sebelumnya</Link>}{pageNum < pageCount && <Link href={makePageUrl(params, pageNum + 1)} className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white">Berikutnya</Link>}</div></nav>}
    </main>
  );
}

function SelectFilter({ name, label, value, entries }: { name: string; label: string; value?: string; entries: [string, string][] }) {
  return <select name={name} defaultValue={value ?? ""} aria-label={label} className="h-11 w-full rounded-xl border border-[#e3e4de] bg-white px-3 text-xs text-[#536057] outline-none focus:border-forest"><option value="">{label}</option>{entries.map(([key, title]) => <option key={key} value={key}>{title}</option>)}</select>;
}

function makePageUrl(params: Record<string, string | string[] | undefined>, page: number) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (typeof value === "string" && key !== "page") query.set(key, value);
  query.set("page", String(page));
  return `/admin/aspirasi?${query.toString()}`;
}
