import Link from "next/link";
import { Check, HeartHandshake } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

export default function ThankYouPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <div className="w-full max-w-[560px] text-center">
        <div className="mb-8 flex justify-center"><Link href="/"><BrandMark /></Link></div>
        <section className="surface rounded-[32px] px-7 py-10 md:px-12 md:py-14">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e7eee7] text-forest"><Check size={29} strokeWidth={2.2} /></span>
          <p className="eyebrow mt-7">Suaramu telah tersampaikan</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.06em] text-forest md:text-4xl">Terima kasih telah menyampaikan suaramu.</h1>
          <p className="mx-auto mt-4 max-w-[390px] text-sm leading-7 text-muted">Setiap masukan adalah langkah kecil menuju perubahan yang lebih baik.</p>
          <div className="mx-auto mt-8 flex max-w-[360px] items-start gap-3 rounded-2xl bg-[#f2f3ef] p-4 text-left"><HeartHandshake size={19} className="mt-0.5 shrink-0 text-forest" /><p className="text-xs leading-5 text-[#657068]">Aspirasi ini bersifat privat dan tidak ditampilkan kepada anggota lain.</p></div>
          <Link href="/" className="mt-8 inline-flex rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1d302b]">Kembali ke beranda</Link>
        </section>
      </div>
    </main>
  );
}
