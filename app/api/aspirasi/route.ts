import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AspirationCategory, AspirationTargetType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { aspirationSchema } from "@/lib/validations/aspiration";

export const dynamic = "force-dynamic";

function matchesToken(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get("ra_aspiration_csrf")?.value;
  if (!cookieToken) return NextResponse.json({ error: "Sesi formulir kedaluwarsa. Muat ulang halaman dan coba lagi." }, { status: 403 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = aspirationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Periksa kembali isianmu." }, { status: 400 });
  }
  if (!matchesToken(cookieToken, parsed.data.csrfToken)) {
    return NextResponse.json({ error: "Sesi formulir tidak cocok. Muat ulang halaman dan coba lagi." }, { status: 403 });
  }

  const data = parsed.data;
  try {
    const senderId = data.isAnonymous ? null : data.senderMemberId?.trim() || null;
    const targetMemberId = data.targetType === "INDIVIDUAL" ? data.targetMemberId?.trim() || null : null;
    const targetJobdeskId = data.targetType === "JOBDESK" ? data.targetJobdeskId?.trim() || null : null;

    await prisma.$transaction(async (tx) => {
      if (senderId) {
        const sender = await tx.member.findFirst({ where: { id: senderId, isActive: true }, select: { id: true } });
        if (!sender) throw new Error("SENDER_NOT_FOUND");
      }
      if (targetMemberId) {
        const target = await tx.member.findFirst({ where: { id: targetMemberId, isActive: true }, select: { id: true } });
        if (!target) throw new Error("TARGET_MEMBER_NOT_FOUND");
      }
      if (targetJobdeskId) {
        const target = await tx.jobdesk.findFirst({ where: { id: targetJobdeskId, isActive: true }, select: { id: true } });
        if (!target) throw new Error("TARGET_JOBDESK_NOT_FOUND");
      }

      await tx.aspiration.create({
        data: {
          isAnonymous: data.isAnonymous,
          senderMemberId: senderId,
          targetType: data.targetType as AspirationTargetType,
          targetMemberId,
          targetJobdeskId,
          category: data.category as AspirationCategory,
          message: data.message,
          expectation: data.expectation?.trim() || null,
          status: "NOT_REVIEWED",
        },
      });
    });

    const response = NextResponse.json({ success: true }, { status: 201, headers: { "Cache-Control": "no-store, private" } });
    response.cookies.delete("ra_aspiration_csrf");
    return response;
  } catch (error) {
    if (error instanceof Error && ["SENDER_NOT_FOUND", "TARGET_MEMBER_NOT_FOUND", "TARGET_JOBDESK_NOT_FOUND"].includes(error.message)) {
      return NextResponse.json({ error: "Pilihan anggota atau jobdesk sudah tidak aktif. Muat ulang halaman dan periksa kembali." }, { status: 400 });
    }
    console.error("Aspiration submission failed.");
    return NextResponse.json({ error: "Aspirasi belum dapat dikirim. Coba lagi beberapa saat." }, { status: 500 });
  }
}
