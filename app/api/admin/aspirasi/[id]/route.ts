import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";
const updateSchema = z.object({
  csrfToken: z.string().min(32).max(128),
  status: z.enum(["NOT_REVIEWED", "IN_REVIEW", "FOLLOWED_UP", "ARCHIVED"]).optional(),
  note: z.string().trim().max(5000).optional(),
  activityPeriodId: z.union([z.string().trim().min(1).max(30), z.null()]).optional(),
}).refine((value) => value.status !== undefined || value.activityPeriodId !== undefined || Boolean(value.note?.length), "Pilih status, periode, atau tulis catatan.");

function secureEquals(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Tidak berwenang." }, { status: 401, headers: { "Cache-Control": "no-store, private" } });
  const cookieToken = (await cookies()).get("ra_admin_csrf")?.value;
  if (!cookieToken) return NextResponse.json({ error: "Sesi aman kedaluwarsa. Muat ulang halaman." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Periksa kembali isian." }, { status: 400 });
  if (!secureEquals(cookieToken, parsed.data.csrfToken)) return NextResponse.json({ error: "Token keamanan tidak cocok." }, { status: 403 });

  const { id } = await context.params;
  if (!id || id.length > 30) return NextResponse.json({ error: "Aspirasi tidak ditemukan." }, { status: 404 });
  const update = parsed.data;
  try {
    await prisma.$transaction(async (tx) => {
      const current = await tx.aspiration.findUnique({ where: { id }, select: { id: true, status: true, activityPeriodId: true } });
      if (!current) throw new Error("ASPIRATION_NOT_FOUND");
      if (update.activityPeriodId) {
        const period = await tx.activityPeriod.findFirst({ where: { id: update.activityPeriodId, isActive: true }, select: { id: true } });
        if (!period) throw new Error("PERIOD_NOT_FOUND");
      }
      const changes: { status?: "NOT_REVIEWED" | "IN_REVIEW" | "FOLLOWED_UP" | "ARCHIVED"; activityPeriodId?: string | null } = {};
      if (update.status && update.status !== current.status) changes.status = update.status;
      if (update.activityPeriodId !== undefined && update.activityPeriodId !== current.activityPeriodId) changes.activityPeriodId = update.activityPeriodId;
      if (Object.keys(changes).length) await tx.aspiration.update({ where: { id }, data: changes });
      if (changes.status) await tx.aspirationStatusHistory.create({ data: { aspirationId: id, adminId: admin.id, fromStatus: current.status, toStatus: changes.status } });
      if (update.note?.trim()) await tx.aspirationNote.create({ data: { aspirationId: id, adminId: admin.id, note: update.note.trim() } });
    });
    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    if (error instanceof Error && error.message === "ASPIRATION_NOT_FOUND") return NextResponse.json({ error: "Aspirasi tidak ditemukan." }, { status: 404 });
    if (error instanceof Error && error.message === "PERIOD_NOT_FOUND") return NextResponse.json({ error: "Periode kegiatan tidak aktif atau tidak ditemukan." }, { status: 400 });
    console.error("Admin aspiration update failed.");
    return NextResponse.json({ error: "Perubahan belum dapat disimpan. Coba kembali." }, { status: 500 });
  }
}
