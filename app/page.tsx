import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  MessageCircleHeart,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";

const principles = [
  {
    number: "01",
    title: "Bebas Berpendapat",
    description: "Sampaikan apa yang ingin kamu ungkapkan dengan jujur dan bertanggung jawab.",
    icon: MessageCircleHeart,
  },
  {
    number: "02",
    title: "Pilihan Identitas",
    description: "Kamu dapat menyampaikan masukan dengan nama atau secara anonim.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Saling Menghargai",
    description: "Setiap masukan merupakan kesempatan untuk memahami dan memperbaiki diri.",
    icon: HeartHandshake,
  },
];

const guide = [
  "Gunakan bahasa yang sopan.",
  "Sampaikan masalah secara jelas.",
  "Berikan masukan yang membangun.",
  "Hindari penghinaan dan serangan pribadi.",
  "Fokus pada perbaikan, bukan menjatuhkan seseorang.",
];

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <header className="page-wrap flex h-[84px] items-center justify-between">
        <Link href="/" className="rounded-xl" aria-label="Beranda Renungan Ambalan">
          <BrandMark />
        </Link>
        <nav className="hidden items-center gap-9 text-sm font-medium text-[#59635d] md:flex" aria-label="Navigasi utama">
          <a className="transition hover:text-forest" href="#tentang">Tentang</a>
          <a className="transition hover:text-forest" href="#panduan">Panduan</a>
          <Link className="transition hover:text-forest" href="/kebijakan-privasi">Privasi</Link>
        </nav>
        <Link href="/aspirasi" className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d302b] focus-visible:ring-2 focus-visible:ring-sage">
          Sampaikan Aspirasi <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </header>

      <section className="page-wrap grid items-center gap-10 pb-16 pt-7 md:min-h-[610px] md:grid-cols-[1.02fr_0.98fr] md:gap-8 md:pb-24 md:pt-10">
        <div className="relative z-10 max-w-[590px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#dfe4dc] bg-white/65 px-4 py-2 text-[0.7rem] font-bold tracking-[0.16em] text-forest">
            <Sparkles size={14} aria-hidden="true" /> RUANG REFLEKSI AMBALAN
          </div>
          <h1 className="max-w-[650px] text-[clamp(3rem,7vw,5.45rem)] font-semibold leading-[1.02] tracking-[-0.075em] text-forest">
            Setiap Suara <span className="relative inline-block">Punya Arti<span className="absolute -bottom-1 left-1 h-2 w-[88%] -rotate-2 rounded-full bg-oat/70" /></span>.
          </h1>
          <p className="mt-7 max-w-[545px] text-[1.02rem] leading-8 text-[#68716b] md:text-[1.1rem]">
            Renungan Ambalan adalah ruang untuk menyampaikan apa yang selama ini ingin diutarakan. Sampaikan pendapat, masukan, evaluasi, maupun apresiasi demi Ambalan yang lebih baik.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/aspirasi" className="group inline-flex items-center gap-3 rounded-full bg-forest px-6 py-4 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(38,59,54,0.15)] transition hover:-translate-y-0.5 hover:bg-[#1d302b]">
              Sampaikan Aspirasi <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <a href="#panduan" className="inline-flex items-center gap-2 rounded-full border border-[#d8ddd7] bg-white/70 px-6 py-4 text-sm font-semibold text-forest transition hover:bg-white">
              Lihat Panduan <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs leading-5 text-muted">
            <ShieldCheck size={15} className="shrink-0 text-forest" aria-hidden="true" /> Tidak ada aspirasi yang ditampilkan secara publik.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] md:ml-auto">
          <div className="absolute -right-8 -top-6 size-28 rounded-full bg-[#e9ece5] blur-[1px]" />
          <div className="absolute -bottom-8 -left-5 size-32 rounded-full bg-[#eee6d8]" />
          <div className="relative overflow-hidden rounded-[34px] border border-white/80 bg-[#e9eee7] shadow-[0_26px_65px_rgba(38,59,54,0.12)]">
            {/* Managed illustration asset is served by the project's storage route. */}
            <img
              src="/manus-storage/async-images/t8LoEj6zUO3w1fWYvHT2kY/image-1.webp"
              alt="Ilustrasi kebersamaan: tiga orang duduk melingkar dan saling mendengarkan di sekitar lentera."
              className="aspect-[4/3] w-full object-cover"
              fetchPriority="high"
            />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-white/70 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md">
              <div>
                <p className="text-sm font-semibold text-forest">Ruang untuk mendengar.</p>
                <p className="mt-0.5 text-xs text-muted">Tanpa menghakimi, bersama berbenah.</p>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eef2ed] text-forest"><UsersRound size={18} aria-hidden="true" /></span>
            </div>
          </div>
          <div className="absolute -left-5 top-12 hidden items-center gap-2 rounded-full border border-white/80 bg-white px-4 py-3 text-xs font-semibold text-forest shadow-lg md:flex">
            <span className="size-2 rounded-full bg-[#7b9b7c]" /> Didengar dengan hati
          </div>
        </div>
      </section>

      <section id="tentang" className="border-y border-[#e8e7e1] bg-white/55 py-16 md:py-20">
        <div className="page-wrap">
          <div className="mb-9 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="eyebrow">Ruang yang saling menjaga</p>
              <h2 className="mt-3 max-w-[620px] text-3xl font-semibold leading-tight tracking-[-0.055em] text-forest md:text-4xl">Menyampaikan dengan jujur. Mendengarkan dengan terbuka.</h2>
            </div>
            <p className="max-w-[350px] text-sm leading-6 text-muted">Setiap suara layak didengar, dan setiap masukan adalah kesempatan untuk tumbuh bersama.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {principles.map(({ number, title, description, icon: Icon }) => (
              <article key={title} className="group rounded-[24px] border border-[#e8e8e1] bg-white p-6 transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(38,59,54,0.08)] md:p-7">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-[#eff2ed] text-forest transition group-hover:bg-forest group-hover:text-white"><Icon size={21} strokeWidth={1.7} aria-hidden="true" /></span>
                  <span className="text-xs font-bold tracking-[0.16em] text-[#a5aba6]">{number}</span>
                </div>
                <h3 className="mt-7 text-lg font-semibold tracking-[-0.035em] text-forest">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="panduan" className="page-wrap grid gap-10 py-16 md:grid-cols-[0.8fr_1.2fr] md:items-center md:py-24">
        <div>
          <p className="eyebrow">Sebelum menyampaikan</p>
          <h2 className="mt-3 max-w-[420px] text-3xl font-semibold leading-tight tracking-[-0.055em] text-forest md:text-4xl">Sampaikan dengan niat untuk bertumbuh.</h2>
          <p className="mt-4 max-w-[390px] text-sm leading-7 text-muted">Aspirasi adalah awal percakapan yang baik. Sampaikan dengan tenang, jelas, dan penuh rasa hormat.</p>
          <Link href="/kebijakan-privasi" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-forest underline decoration-[#c7d1c7] underline-offset-4 hover:decoration-forest">
            Baca kebijakan privasi <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="rounded-[28px] bg-[#edf0e9] p-6 md:p-9">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-white text-forest"><HeartHandshake size={18} aria-hidden="true" /></span>
            <div><p className="text-sm font-semibold text-forest">Panduan penyampaian</p><p className="text-xs text-muted">Agar setiap masukan membawa kebaikan.</p></div>
          </div>
          <ol className="space-y-3">
            {guide.map((item, index) => (
              <li key={item} className="flex items-start gap-3 rounded-2xl bg-white/80 px-4 py-3 text-sm leading-6 text-[#505b54]">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#e8ede6] text-[0.68rem] font-bold text-forest">{index + 1}</span>{item}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page-wrap pb-16 md:pb-24">
        <div className="relative overflow-hidden rounded-[30px] bg-forest px-6 py-9 text-white md:px-12 md:py-11">
          <div className="absolute -right-8 -top-16 size-56 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-10 size-40 rounded-full border border-white/10" />
          <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-[#d4dfd5]">SUARAMU BERARTI</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] md:text-3xl">Ada yang ingin kamu sampaikan?</h2>
              <p className="mt-2 text-sm text-[#d4dfd5]">Ambil waktu sejenak. Kami siap mendengar.</p>
            </div>
            <Link href="/aspirasi" className="inline-flex items-center justify-center gap-3 rounded-full bg-[#f8f7f4] px-6 py-4 text-sm font-semibold text-forest transition hover:-translate-y-0.5 hover:bg-white">
              Mulai menyampaikan <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e6e5de] bg-white/55 py-7">
        <div className="page-wrap flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3"><BrandMark compact /><span className="text-sm font-semibold tracking-[-0.03em] text-forest">Renungan Ambalan</span></div>
          <p className="text-xs text-muted">Ruang untuk Mendengar, Memahami, dan Berbenah.</p>
          <div className="flex items-center gap-5 text-xs font-medium text-muted"><Link href="/kebijakan-privasi" className="hover:text-forest">Kebijakan Privasi</Link><Link href="/admin/login" className="hover:text-forest">Admin</Link></div>
        </div>
      </footer>
    </main>
  );
}
