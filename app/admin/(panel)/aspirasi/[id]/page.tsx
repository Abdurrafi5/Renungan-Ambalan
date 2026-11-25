import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MessageCircle, ShieldCheck } from "lucide-react";
import { AspirationAdminActions } from "@/components/admin/AspirationAdminActions";
import { categoryLabels, statusLabels, targetLabels } from "@/lib/aspiration-copy";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Detail Aspirasi" };
const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default async function AspirationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await prisma.aspiration.findUnique({ where: { id }, include: { sender: { select: { name: true } }, targetMember: { select: { name: true } }, targetJobdesk: { select: { name: true } }, activityPeriod: { select: { name: true } }, notes: { orderBy: { createdAt: "desc" }, include: { admin: { select: { name: true } } } }, statusHistory: { orderBy: { createdAt: "desc" }, include: { admin: { select: { name: true } } } } } });
  if (!item) notFound();
  const periods = await prisma.activityPeriod.findMany({ where: { OR: [{ isActive: true }, ...(item.activityPeriodId ? [{ id: item.activityPeriodId }] : [])] }, orderBy: [{ isActive: "desc" }, { startsAt: "desc" }], select: { id: true, name: true, isActive: true } });
  const target = item.targetType === "INDIVIDUAL" ? item.targetMember?.name ?? "Anggota tidak tersedia" : item.targetType === "JOBDESK" ? item.targetJobdesk?.name ?? "Jobdesk tidak tersedia" : targetLabels[item.targetType];

  return (
    <main className="mx-auto max-w-[1180px]">
      <Link href="/admin/aspirasi" className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-forest"><ArrowLeft size={15} /> Kembali ke daftar aspirasi</Link>
      <header className="mt-4 flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow">Detail privat</p><h1 className="mt-2 text-2xl font-semibold tracking-[-0.055em] text-forest">Aspirasi <span className="font-mono text-xl">#{item.id.slice(-8)}</span></h1><p className="mt-2 inline-flex items-center gap-2 text-xs text-muted"><CalendarDays size={14} /> {dateFmt.format(item.createdAt)}</p></div><span className="rounded-full bg-[#eff2ed] px-4 py-2 text-xs font-semibold text-forest">{statusLabels[item.status]}</span></header>
      <div className="mt-6 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <section className="rounded-[22px] border border-[#e8e8e1] bg-white p-5 md:p-7">
            <div className="flex flex-wrap gap-2"><span className="rounded-full bg-[#eef2ed] px-3 py-1 text-xs font-semibold text-forest">{categoryLabels[item.category]}</span><span className="rounded-full bg-[#f3f0e9] px-3 py-1 text-xs font-medium text-[#766951]">{targetLabels[item.targetType]}</span></div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2"><Info label="Identitas pengirim">{item.isAnonymous ? <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} /> Anonim</span> : item.sender?.name ?? "Nama tidak tersedia"}</Info><Info label="Tujuan spesifik">{target}</Info>{item.activityPeriod && <Info label="Periode kegiatan">{item.activityPeriod.name}</Info>}</div>
            <div className="mt-6 border-t border-[#efefe9] pt-5"><h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-muted">Isi aspirasi</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#3f4b43]">{item.message}</p></div>
            {item.expectation && <div className="mt-5 border-t border-[#efefe9] pt-5"><h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-muted">Harapan atau solusi</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#3f4b43]">{item.expectation}</p></div>}
          </section>
          <section className="rounded-[22px] border border-[#e8e8e1] bg-white p-5 md:p-7"><h2 className="flex items-center gap-2 text-sm font-semibold text-forest"><MessageCircle size={17} /> Catatan internal</h2><p className="mt-1 text-xs text-muted">Bagian ini hanya terlihat oleh admin yang berwenang.</p>{item.notes.length ? <ol className="mt-5 space-y-3">{item.notes.map((note) => <li key={note.id} className="rounded-2xl bg-[#f4f5f1] p-4"><p className="whitespace-pre-wrap text-sm leading-6 text-[#48554b]">{note.note}</p><p className="mt-3 text-[0.68rem] text-muted">{note.admin.name} · {dateFmt.format(note.createdAt)}</p></li>)}</ol> : <p className="mt-5 rounded-xl border border-dashed border-[#dfe2da] px-4 py-6 text-center text-xs text-muted">Belum ada catatan internal.</p>}</section>
        </div>
        <div className="space-y-4">
          <AspirationAdminActions id={item.id} currentStatus={item.status} currentPeriodId={item.activityPeriodId} periods={periods} />
          <section className="rounded-[22px] border border-[#e8e8e1] bg-white p-5"><h2 className="text-sm font-semibold text-forest">Riwayat status</h2>{item.statusHistory.length ? <ol className="mt-5 space-y-4">{item.statusHistory.map((entry) => <li key={entry.id} className="relative border-l border-[#dfe5dd] pb-1 pl-4 last:border-transparent"><span className="absolute -left-[5px] top-1 size-2.5 rounded-full bg-[#6e8a72] ring-4 ring-white" /><p className="text-xs font-semibold text-forest">{entry.fromStatus ? `${statusLabels[entry.fromStatus]} → ` : ""}{statusLabels[entry.toStatus]}</p><p className="mt-1 text-[0.68rem] text-muted">{entry.admin.name} · {dateFmt.format(entry.createdAt)}</p></li>)}</ol> : <p className="mt-4 rounded-xl bg-[#f4f5f1] p-4 text-xs leading-5 text-muted">Belum ada perubahan status.</p>}</section>
        </div>
      </div>
    </main>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) { return <div><dt className="text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-muted">{label}</dt><dd className="mt-1.5 text-sm font-medium text-forest">{children}</dd></div>; }
