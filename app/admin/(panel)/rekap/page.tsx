import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Download, FileSpreadsheet, FileText } from "lucide-react";
import { categoryLabels, targetLabels } from "@/lib/aspiration-copy";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rekap Aspirasi" };
type GroupKey = "category" | "target" | "individual" | "jobdesk" | "period";

export default async function RekapPage({ searchParams }: { searchParams: Promise<{ group?: string }> }) {
  const { group: rawGroup } = await searchParams;
  const group: GroupKey = (["category", "target", "individual", "jobdesk", "period"] as const).find((key) => key === rawGroup) ?? "category";
  const records = await prisma.aspiration.findMany({ select: { category: true, targetType: true, targetMember: { select: { name: true } }, targetJobdesk: { select: { name: true } }, activityPeriod: { select: { name: true } } } });
  const counts = new Map<string, number>();
  for (const row of records) {
    const key = group === "category" ? categoryLabels[row.category]
      : group === "target" ? targetLabels[row.targetType]
      : group === "individual" ? row.targetType === "INDIVIDUAL" ? row.targetMember?.name ?? "Anggota tidak aktif" : "Tidak ditujukan kepada individu"
      : group === "jobdesk" ? row.targetType === "JOBDESK" ? row.targetJobdesk?.name ?? "Jobdesk tidak aktif" : "Tidak ditujukan kepada jobdesk"
      : row.activityPeriod?.name ?? "Tanpa periode kegiatan";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const tabs: [GroupKey, string][] = [["category", "Kategori"], ["target", "Tujuan"], ["individual", "Individu"], ["jobdesk", "Jobdesk"], ["period", "Periode kegiatan"]];
  const rows = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return (
    <main className="mx-auto max-w-[1240px]">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">Evaluasi & tindak lanjut</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-forest">Rekap aspirasi</h1><p className="mt-2 text-sm text-muted">Kelompokkan data untuk membantu refleksi kegiatan.</p></div><div className="flex flex-wrap gap-2"><a href={`/api/admin/export?format=xlsx&group=${group}`} className="inline-flex items-center gap-2 rounded-full border border-[#dfe4dd] bg-white px-4 py-2.5 text-xs font-semibold text-forest transition hover:bg-[#f3f5f1]"><FileSpreadsheet size={15} /> Excel</a><a href={`/api/admin/export?format=pdf&group=${group}`} className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1d302b]"><FileText size={15} /> PDF</a></div></header>
      <nav aria-label="Kelompok rekap" className="mt-6 flex gap-2 overflow-x-auto rounded-2xl border border-[#e8e8e1] bg-white p-2">{tabs.map(([key, label]) => <Link key={key} href={`/admin/rekap?group=${key}`} aria-current={group === key ? "page" : undefined} className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${group === key ? "bg-forest text-white" : "text-[#69746c] hover:bg-[#f3f5f1] hover:text-forest"}`}>{label}</Link>)}</nav>
      <section className="mt-5 rounded-[22px] border border-[#e8e8e1] bg-white p-5 md:p-7"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#eef2ed] text-forest"><BarChart3 size={18} /></span><div><h2 className="text-sm font-semibold text-forest">Ringkasan berdasarkan {tabs.find(([key]) => key === group)?.[1].toLocaleLowerCase("id-ID")}</h2><p className="mt-0.5 text-xs text-muted">{records.length} aspirasi privat</p></div></div>{rows.length ? <div className="mt-6 divide-y divide-[#efefe9]">{rows.map(([label, count]) => <div key={label} className="flex items-center gap-4 py-3.5"><span className="min-w-0 flex-1 truncate text-sm font-medium text-[#4e5a52]">{label}</span><span className="text-xs text-muted">{count} aspirasi</span><span className="h-2 w-[30%] max-w-[180px] overflow-hidden rounded-full bg-[#eef0eb]"><span className="block h-full rounded-full bg-[#718c76]" style={{ width: `${Math.max(6, Math.round((count / Math.max(1, ...rows.map((entry) => entry[1]))) * 100))}%` }} /></span></div>)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-[#dfe2da] p-10 text-center"><Download className="mx-auto text-muted" size={20} /><p className="mt-3 text-sm font-medium text-forest">Belum ada data untuk direkap.</p><p className="mt-1 text-xs text-muted">Ringkasan akan muncul setelah aspirasi masuk.</p></div>}</section>
      <p className="mt-4 rounded-2xl bg-[#eff2ed] px-4 py-3 text-xs leading-5 text-[#59665d]">Ekspor hanya tersedia untuk admin terautentikasi. Aspirasi anonim diekspor sebagai “Anonim”; identitas pengirim anonim tidak disimpan dan tidak dicantumkan.</p>
    </main>
  );
}
