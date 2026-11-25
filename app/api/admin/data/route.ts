import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
const kinds = ["member", "jobdesk", "admin", "period"] as const;
const common = { csrfToken: z.string().min(32).max(128), kind: z.enum(kinds) };
const createSchema = z.object({ ...common, name: z.string().trim().min(2).max(160), email: z.string().trim().email().max(254).optional(), description: z.string().trim().max(500).optional(), startsAt: z.string().datetime().optional(), endsAt: z.string().datetime().nullable().optional() });
const updateSchema = z.object({ ...common, id: z.string().trim().min(1).max(30), name: z.string().trim().min(2).max(160).optional(), email: z.string().trim().email().max(254).optional(), description: z.string().trim().max(500).optional(), startsAt: z.string().datetime().optional(), endsAt: z.string().datetime().nullable().optional(), isActive: z.boolean().optional() });

function matchesToken(a: string, b: string) { const x = Buffer.from(a); const y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); }
async function authenticated(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return { error: NextResponse.json({ error: "Tidak berwenang." }, { status: 401, headers: { "Cache-Control": "no-store, private" } }) } as const;
  const cookie = (await cookies()).get("ra_admin_csrf")?.value;
  if (!cookie) return { error: NextResponse.json({ error: "Sesi keamanan berakhir. Muat ulang halaman." }, { status: 403 }) } as const;
  let body: { csrfToken?: string };
  try { body = await request.clone().json() as { csrfToken?: string }; } catch { return { error: NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }) } as const; }
  if (!body.csrfToken || !matchesToken(cookie, body.csrfToken)) return { error: NextResponse.json({ error: "Token keamanan tidak cocok." }, { status: 403 }) } as const;
  return { admin } as const;
}

export async function POST(request: Request) {
  const auth = await authenticated(request);
  if ("error" in auth) return auth.error;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Periksa kembali data." }, { status: 400 });
  const data = parsed.data;
  try {
    if (data.kind === "member") await prisma.member.create({ data: { name: data.name } });
    else if (data.kind === "jobdesk") await prisma.jobdesk.create({ data: { name: data.name, description: data.description || null } });
    else if (data.kind === "admin") {
      if (!data.email) return NextResponse.json({ error: "Email admin wajib diisi." }, { status: 400 });
      await prisma.admin.create({ data: { name: data.name, email: data.email.toLowerCase() } });
    } else await prisma.activityPeriod.create({ data: { name: data.name, startsAt: data.startsAt ? new Date(data.startsAt) : new Date(), endsAt: data.endsAt ? new Date(data.endsAt) : null } });
    return NextResponse.json({ success: true }, { status: 201, headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") return NextResponse.json({ error: "Nama atau email tersebut sudah terdaftar." }, { status: 409 });
    console.error("Admin master-data create failed.");
    return NextResponse.json({ error: "Data belum dapat disimpan." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await authenticated(request);
  if ("error" in auth) return auth.error;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Periksa kembali data." }, { status: 400 });
  const data = parsed.data;
  try {
    if (data.kind === "member") await prisma.member.update({ where: { id: data.id }, data: { ...(data.name ? { name: data.name } : {}), ...(data.isActive !== undefined ? { isActive: data.isActive } : {}) } });
    else if (data.kind === "jobdesk") await prisma.jobdesk.update({ where: { id: data.id }, data: { ...(data.name ? { name: data.name } : {}), ...(data.description !== undefined ? { description: data.description || null } : {}), ...(data.isActive !== undefined ? { isActive: data.isActive } : {}) } });
    else if (data.kind === "admin") await prisma.admin.update({ where: { id: data.id }, data: { ...(data.name ? { name: data.name } : {}), ...(data.email ? { email: data.email.toLowerCase() } : {}), ...(data.isActive !== undefined ? { isActive: data.isActive } : {}) } });
    else await prisma.activityPeriod.update({ where: { id: data.id }, data: { ...(data.name ? { name: data.name } : {}), ...(data.startsAt ? { startsAt: new Date(data.startsAt) } : {}), ...(data.endsAt !== undefined ? { endsAt: data.endsAt ? new Date(data.endsAt) : null } : {}), ...(data.isActive !== undefined ? { isActive: data.isActive } : {}) } });
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") return NextResponse.json({ error: "Nama atau email tersebut sudah digunakan." }, { status: 409 });
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2025") return NextResponse.json({ error: "Data tidak ditemukan." }, { status: 404 });
    console.error("Admin master-data update failed.");
    return NextResponse.json({ error: "Perubahan belum dapat disimpan." }, { status: 500 });
  }
}
