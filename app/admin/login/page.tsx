import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { AdminLoginButton } from "@/components/admin/AdminLoginButton";

export const metadata: Metadata = { title: "Masuk Admin" };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const notAdmin = error === "not-admin";
  const oauthError = error === "oauth";
  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-[510px]">
        <div className="mb-8 flex items-center justify-between"><Link href="/"><BrandMark /></Link><Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-forest"><ArrowLeft size={14} /> Beranda</Link></div>
        <section className="surface rounded-[30px] p-7 md:p-10">
          <span className="grid size-12 place-items-center rounded-2xl bg-[#eff2ed] text-forest"><LockKeyhole size={21} /></span>
          <p className="eyebrow mt-6">Area khusus pengelola</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em] text-forest">Masuk sebagai admin.</h1>
          <p className="mt-3 text-sm leading-7 text-muted">Aspirasi dan catatan internal hanya dapat dilihat oleh admin terautentikasi yang sudah diizinkan.</p>
          {notAdmin && <div role="alert" className="mt-5 flex gap-2 rounded-2xl border border-[#eed7cb] bg-[#fff8f4] p-4 text-sm leading-6 text-[#8c4d38]"><AlertCircle size={17} className="mt-0.5 shrink-0" /> Akun Manus ini belum memiliki izin admin di Renungan Ambalan. Silakan gunakan akun admin yang diizinkan.</div>}
          {oauthError && <div role="alert" className="mt-5 flex gap-2 rounded-2xl border border-[#eed7cb] bg-[#fff8f4] p-4 text-sm leading-6 text-[#8c4d38]"><AlertCircle size={17} className="mt-0.5 shrink-0" /> Login belum berhasil. Silakan coba lagi.</div>}
          <AdminLoginButton />
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-[#f4f5f1] p-4"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-forest" /><p className="text-xs leading-5 text-[#6c766f]">Login menggunakan akun Manus. Hanya identitas yang terdaftar sebagai admin aktif yang dapat membuka dashboard.</p></div>
        </section>
        <p className="mt-5 text-center text-xs text-muted">Butuh akses? Hubungi pengelola Renungan Ambalan.</p>
      </div>
    </main>
  );
}
