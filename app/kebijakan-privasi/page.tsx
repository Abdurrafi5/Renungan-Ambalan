import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-4 py-6 md:px-8 md:py-10">
      <div className="page-wrap">
        <header className="flex items-center justify-between">
          <Link href="/" aria-label="Kembali ke beranda"><BrandMark /></Link>
          <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-[#dfe3dd] bg-white/70 px-4 py-2.5 text-sm font-semibold text-forest transition hover:bg-white"><ArrowLeft size={15} /> Beranda</Link>
        </header>
        <article className="surface mx-auto mt-10 max-w-[800px] rounded-[30px] px-6 py-8 md:mt-14 md:px-12 md:py-12">
          <p className="eyebrow">Privasi & kepercayaan</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.06em] text-forest md:text-5xl">Suaramu dijaga dengan penuh tanggung jawab.</h1>
          <p className="mt-5 text-base leading-8 text-[#69736c]">Aspirasi di Renungan Ambalan bersifat privat. Isi aspirasi tidak ditampilkan kepada anggota lain atau dipasang di halaman publik. Hanya admin yang terautentikasi dan diizinkan yang dapat mengelola aspirasi untuk keperluan evaluasi.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl bg-[#eff2ed] p-5"><ShieldCheck size={21} className="text-forest" /><h2 className="mt-3 font-semibold text-forest">Jika memilih anonim</h2><p className="mt-2 text-sm leading-6 text-[#657068]">Identitas anggota tidak dicantumkan dan ID anggota pengirim tidak disimpan pada rekaman aspirasi anonim. Tidak ada fitur untuk mencari tahu siapa pengirim anonim.</p></section>
            <section className="rounded-2xl bg-[#f3eee5] p-5"><LockKeyhole size={21} className="text-forest" /><h2 className="mt-3 font-semibold text-forest">Jika menggunakan nama</h2><p className="mt-2 text-sm leading-6 text-[#657068]">Nama anggota yang dipilih disimpan bersama aspirasi agar admin dapat memahami konteks masukan tersebut.</p></section>
          </div>
          <div className="mt-8 space-y-5 text-sm leading-7 text-[#69736c]">
            <section><h2 className="font-semibold text-forest">Siapa yang dapat melihat aspirasi?</h2><p>Anggota lain tidak dapat membuka aspirasi. Isi, catatan internal, status tindak lanjut, dan rekap hanya tersedia di area admin yang dilindungi autentikasi serta pemeriksaan izin.</p></section>
            <section><h2 className="font-semibold text-forest">Metadata teknis</h2><p>Analitik situs dinonaktifkan dan aplikasi tidak menyimpan alamat IP atau user-agent sebagai bagian dari data aspirasi. Namun, layanan hosting, jaringan, atau penyedia infrastruktur dapat mengelola log teknis sesuai kebijakan mereka. Karena itu, kami tidak menjanjikan anonimitas mutlak di luar data yang dikendalikan aplikasi.</p></section>
            <section><h2 className="font-semibold text-forest">Cara menyampaikan</h2><p>Jaga bahasa tetap sopan dan konstruktif. Fokus pada kejadian, dampak, serta perbaikan yang diharapkan; hindari penghinaan dan serangan pribadi.</p></section>
          </div>
          <div className="mt-9 border-t border-[#ecebe5] pt-6"><Link href="/aspirasi" className="inline-flex items-center justify-center rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1d302b]">Saya mengerti, lanjutkan</Link></div>
        </article>
      </div>
    </main>
  );
}
