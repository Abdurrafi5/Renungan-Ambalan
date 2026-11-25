import type { Metadata } from "next";
import { CalendarDays, ShieldCheck, UsersRound, Wrench } from "lucide-react";
import { AdminDataManager } from "@/components/admin/AdminDataManager";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manajemen Data" };

export default async function AdminDataPage() {
  const [members, jobdesks, admins, periods, current] = await Promise.all([
    prisma.member.findMany({ orderBy: [{ isActive: "desc" }, { name: "asc" }], select: { id: true, name: true, isActive: true } }),
    prisma.jobdesk.findMany({ orderBy: [{ isActive: "desc" }, { name: "asc" }], select: { id: true, name: true, description: true, isActive: true } }),
    prisma.admin.findMany({ orderBy: [{ isActive: "desc" }, { name: "asc" }], select: { id: true, name: true, email: true, isActive: true } }),
    prisma.activityPeriod.findMany({ orderBy: [{ isActive: "desc" }, { startsAt: "desc" }], select: { id: true, name: true, startsAt: true, endsAt: true, isActive: true } }),
    getCurrentAdmin(),
  ]);
  return (
    <main className="mx-auto max-w-[1240px]">
      <header><p className="eyebrow">Pengaturan pengelola</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-forest">Data master</h1><p className="mt-2 max-w-[650px] text-sm leading-6 text-muted">Kelola pilihan anggota, jobdesk, akses admin, dan periode kegiatan. Data yang tidak aktif tetap tersimpan untuk menjaga relasi aspirasi lama.</p></header>
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <DataPanel icon={<UsersRound size={18} />} title="Anggota" count={members.length} description="Nama anggota tersedia di formulir aspirasi." kind="member" items={members} />
        <DataPanel icon={<Wrench size={18} />} title="Jobdesk" count={jobdesks.length} description="Tujuan aspirasi yang dapat dikelola admin." kind="jobdesk" items={jobdesks} />
        <DataPanel icon={<ShieldCheck size={18} />} title="Akun admin" count={admins.length} description="Hanya akun ini yang dapat mengakses dashboard." kind="admin" items={admins} currentAdminId={current?.id} />
        <DataPanel icon={<CalendarDays size={18} />} title="Periode kegiatan" count={periods.length} description="Untuk pengelompokan rekap dan evaluasi." kind="period" items={periods.map((period) => ({ ...period, startsAt: period.startsAt.toISOString(), endsAt: period.endsAt?.toISOString() ?? null }))} />
      </div>
    </main>
  );
}

function DataPanel({ icon, title, count, description, kind, items, currentAdminId }: { icon: React.ReactNode; title: string; count: number; description: string; kind: "member" | "jobdesk" | "admin" | "period"; items: ({ id: string; name: string; isActive: boolean; description?: string | null; email?: string; startsAt?: string; endsAt?: string | null })[]; currentAdminId?: string }) {
  return <section className="rounded-[22px] border border-[#e8e8e1] bg-white p-5 md:p-6"><header className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#eff2ed] text-forest">{icon}</span><div className="min-w-0 flex-1"><h2 className="text-sm font-semibold text-forest">{title}</h2><p className="mt-0.5 text-xs text-muted">{description}</p></div><span className="rounded-full bg-[#f2f4f0] px-3 py-1 text-xs font-semibold text-forest">{count}</span></header><AdminDataManager kind={kind} items={items} currentAdminId={currentAdminId} /></section>;
}
