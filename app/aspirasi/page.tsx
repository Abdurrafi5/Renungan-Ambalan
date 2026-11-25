import type { Metadata } from "next";
import { AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { AspirationWizard } from "@/components/aspiration/AspirationWizard";
import { BrandMark } from "@/components/brand-mark";
import { prisma } from "@/lib/db/prisma";

export const metadata: Metadata = { title: "Sampaikan Aspirasi" };
export const dynamic = "force-dynamic";

export default async function AspirationPage() {
  try {
    const [members, jobdesks] = await Promise.all([
      prisma.member.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
      prisma.jobdesk.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    ]);
    return <AspirationWizard members={members} jobdesks={jobdesks} />;
  } catch {
    return (
      <main className="grid min-h-screen place-items-center px-4 py-12">
        <section className="surface w-full max-w-[520px] rounded-[28px] p-7 text-center md:p-10">
          <Link href="/" className="mb-8 inline-flex"><BrandMark /></Link>
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#f4eee7] text-[#916242]"><AlertCircle size={22} /></span>
          <h1 className="mt-5 text-2xl font-semibold tracking-[-0.05em] text-forest">Formulir sedang disiapkan</h1>
          <p className="mt-3 text-sm leading-6 text-muted">Data anggota dan jobdesk belum dapat dimuat. Silakan coba lagi sebentar, atau kembali ke halaman utama.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/aspirasi" className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white">Coba lagi</Link><Link href="/" className="inline-flex items-center gap-2 rounded-full border border-[#dfe1da] bg-white px-5 py-3 text-sm font-semibold text-forest"><ArrowLeft size={15} /> Beranda</Link></div>
        </section>
      </main>
    );
  }
}
