import Link from "next/link";
import { ArrowUpRight, Eye, EyeOff, Inbox, UsersRound } from "lucide-react";
import { AdminBarChart } from "@/components/admin/AdminBarChart";
import { categoryLabels, statusLabels, targetLabels } from "@/lib/aspiration-copy";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

const categoryColors: Record<string, string> = { VENT: "#9a7359", CRITICISM: "#a96e5c", SUGGESTION: "#526f60", EVALUATION: "#718e91", APPRECIATION: "#be9b57" };
const statusColors: Record<string, string> = { NOT_REVIEWED: "#a96e5c", IN_REVIEW: "#be9b57", FOLLOWED_UP: "#526f60", ARCHIVED: "#858b86" };

export default async function AdminOverviewPage() {
  const [total, anonymous, named, groupedStatus, groupedCategory, groupedTarget] = await Promise.all([
    prisma.aspiration.count(),
    prisma.aspiration.count({ where: { isAnonymous: true } }),
    prisma.aspiration.count({ where: { isAnonymous: false } }),
    prisma.aspiration.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.aspiration.groupBy({ by: ["category"], _count: { _all: true } }),
    prisma.aspiration.groupBy({ by: ["targetType"], _count: { _all: true } }),
  ]);
  const statusValues = new Map(groupedStatus.map((item) => [item.status, item._count._all]));
  const categoryItems = groupedCategory.map((item) => ({ label: categoryLabels[item.category], value: item._count._all, color: categoryColors[item.category] }));
  const targetItems = groupedTarget.map((item) => ({ label: targetLabels[item.targetType], value: item._count._all, color: "#647c69" }));
  const unreviewed = statusValues.get("NOT_REVIEWED") ?? 0;
  const reviewed = total - unreviewed;

  return (
    <main className="mx-auto max-w-[1240px]">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">Ruang pengelola</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-forest">Ringkasan aspirasi</h1><p className="mt-2 text-sm text-muted">Setiap masukan dirangkum dengan penuh tanggung jawab.</p></div><Link href="/admin/aspirasi" className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d302b]">Lihat aspirasi <ArrowUpRight size={15} /></Link></header>

      <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistik aspirasi">
        <Metric title="Total aspirasi" value={total} icon={<Inbox size={18} />} detail="Semua kiriman tersimpan" />
        <Metric title="Secara anonim" value={anonymous} icon={<EyeOff size={18} />} detail="Tanpa ID pengirim tersimpan" />
        <Metric title="Menggunakan nama" value={named} icon={<UsersRound size={18} />} detail="Nama dipilih pengirim" />
        <Metric title="Sudah ditinjau" value={reviewed} icon={<Eye size={18} />} detail={`${unreviewed} belum ditinjau`} />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-2">
        <AdminBarChart title="Aspirasi berdasarkan kategori" items={categoryItems} total={total} />
        <AdminBarChart title="Aspirasi berdasarkan tujuan" items={targetItems} total={total} />
      </section>

      <section className="mt-4 rounded-[22px] border border-[#e8e8e1] bg-white p-5 md:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold text-forest">Status penanganan</h2><p className="mt-1 text-xs text-muted">Perubahan status tercatat bersama admin dan waktunya.</p></div><Link href="/admin/aspirasi" className="text-xs font-semibold text-forest underline decoration-[#c7d1c7] underline-offset-4">Buka daftar aspirasi</Link></div><div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">{Object.entries(statusLabels).map(([key, label]) => <div key={key} className="flex items-center gap-3 rounded-xl bg-[#f5f6f3] px-4 py-3"><span className="size-2.5 rounded-full" style={{ backgroundColor: statusColors[key] }} /><span className="min-w-0 flex-1 truncate text-xs font-medium text-[#536057]">{label}</span><span className="text-sm font-semibold text-forest">{statusValues.get(key as keyof typeof statusLabels) ?? 0}</span></div>)}</div></section>
    </main>
  );
}

function Metric({ title, value, icon, detail }: { title: string; value: number; icon: React.ReactNode; detail: string }) {
  return <article className="rounded-[20px] border border-[#e8e8e1] bg-white p-5"><div className="flex items-center justify-between gap-3"><span className="text-xs font-medium text-muted">{title}</span><span className="grid size-9 place-items-center rounded-xl bg-[#eef2ed] text-forest">{icon}</span></div><p className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-forest">{value.toLocaleString("id-ID")}</p><p className="mt-1 text-[0.68rem] text-muted">{detail}</p></article>;
}
