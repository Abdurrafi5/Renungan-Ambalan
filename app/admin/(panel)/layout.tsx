import Link from "next/link";
import { redirect } from "next/navigation";
import { BarChart3, Inbox, LayoutDashboard, Settings2 } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";
import { getCurrentAdmin } from "@/lib/auth/admin";

const navigation = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/aspirasi", label: "Aspirasi", icon: Inbox },
  { href: "/admin/rekap", label: "Rekap", icon: BarChart3 },
  { href: "/admin/data", label: "Data master", icon: Settings2 },
];

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[245px_1fr]">
      <aside className="border-b border-[#e7e7e0] bg-white/75 px-4 py-4 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
        <Link href="/" aria-label="Ke situs publik"><BrandMark /></Link>
        <p className="mt-9 hidden px-3 text-[0.65rem] font-bold tracking-[0.16em] text-muted lg:block">RUANG PENGELOLA</p>
        <nav aria-label="Navigasi admin" className="mt-5 flex gap-2 overflow-x-auto lg:flex-col">
          {navigation.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className="inline-flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#717a72] transition hover:bg-[#eff2ed] hover:text-forest"><Icon size={17} /> {label}</Link>)}
        </nav>
        <div className="mt-8 hidden rounded-2xl bg-[#f1f3ef] p-4 lg:block"><p className="text-xs font-semibold text-forest">Privat & terlindungi</p><p className="mt-1 text-[0.68rem] leading-5 text-muted">Data hanya dapat dibuka oleh admin yang berwenang.</p></div>
        <div className="mt-4 flex items-center gap-3 border-t border-[#eaeae4] pt-4 lg:absolute lg:bottom-5 lg:left-5 lg:right-5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eaf0e9] text-xs font-bold text-forest">{admin.name.slice(0, 1).toLocaleUpperCase("id-ID")}</span>
          <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-forest">{admin.name}</span><span className="block truncate text-[0.65rem] text-muted">Admin</span></span>
          <AdminLogoutButton />
        </div>
      </aside>
      <div className="min-w-0 px-4 py-6 sm:px-7 lg:px-10 lg:py-9">{children}</div>
    </div>
  );
}
