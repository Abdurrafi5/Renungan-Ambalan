import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { categoryLabels, targetLabels } from "@/lib/aspiration-copy";
import { prisma } from "@/lib/db/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type GroupKey = "individual" | "jobdesk" | "category" | "period";
const groupLabels: Record<GroupKey, string> = { individual: "Individu", jobdesk: "Jobdesk", category: "Kategori", period: "Periode kegiatan" };
const dateFmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jakarta" });

function groupValue(item: { targetType: string; category: keyof typeof categoryLabels; targetMember: { name: string } | null; targetJobdesk: { name: string } | null; activityPeriod: { name: string } | null }, key: GroupKey) {
  if (key === "category") return categoryLabels[item.category];
  if (key === "individual") return item.targetType === "INDIVIDUAL" ? item.targetMember?.name ?? "Anggota tidak aktif" : "Tidak ditujukan kepada individu";
  if (key === "jobdesk") return item.targetType === "JOBDESK" ? item.targetJobdesk?.name ?? "Jobdesk tidak aktif" : "Tidak ditujukan kepada jobdesk";
  return item.activityPeriod?.name ?? "Tanpa periode kegiatan";
}

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Tidak berwenang." }, { status: 401, headers: { "Cache-Control": "no-store, private" } });
  const url = new URL(request.url);
  const format = url.searchParams.get("format");
  const rawGroup = url.searchParams.get("group") ?? "category";
  const group = (["individual", "jobdesk", "category", "period"] as const).find((item) => item === rawGroup) ?? "category";
  if (format !== "xlsx" && format !== "pdf") return NextResponse.json({ error: "Format ekspor tidak didukung." }, { status: 400 });

  const records = await prisma.aspiration.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, isAnonymous: true, sender: { select: { name: true } }, targetType: true, targetMember: { select: { name: true } }, targetJobdesk: { select: { name: true } }, activityPeriod: { select: { name: true } }, category: true, message: true, expectation: true, status: true, createdAt: true },
  });
  const rows = records.map((item) => ({
    id: item.id,
    created: dateFmt.format(item.createdAt),
    sender: item.isAnonymous ? "Anonim" : item.sender?.name ?? "Nama tidak tersedia",
    target: item.targetType === "INDIVIDUAL" ? item.targetMember?.name ?? "Anggota tidak aktif" : item.targetType === "JOBDESK" ? item.targetJobdesk?.name ?? "Jobdesk tidak aktif" : targetLabels[item.targetType],
    group: groupValue(item, group),
    category: categoryLabels[item.category],
    status: item.status,
    message: item.message,
    expectation: item.expectation ?? "",
  }));
  const baseHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  const stamp = new Date().toISOString().slice(0, 10);

  if (format === "xlsx") {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Renungan Ambalan";
    workbook.created = new Date();
    const sheet = workbook.addWorksheet("Rekap Aspirasi", { views: [{ state: "frozen", ySplit: 1 }] });
    sheet.columns = [
      { header: "ID Aspirasi", key: "id", width: 16 }, { header: "Tanggal & waktu", key: "created", width: 23 },
      { header: "Pengirim", key: "sender", width: 24 }, { header: "Tujuan", key: "target", width: 34 },
      { header: `Kelompok ${groupLabels[group]}`, key: "group", width: 34 }, { header: "Kategori", key: "category", width: 22 },
      { header: "Status", key: "status", width: 22 }, { header: "Isi aspirasi", key: "message", width: 68 },
      { header: "Harapan / solusi", key: "expectation", width: 60 },
    ];
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF263B36" } };
    for (const row of rows) sheet.addRow(row);
    sheet.autoFilter = { from: "A1", to: "I1" };
    const buffer = await workbook.xlsx.writeBuffer();
    return new NextResponse(new Uint8Array(buffer), { headers: { ...baseHeaders, "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="renungan-ambalan-${stamp}.xlsx"` } });
  }

  const document = new PDFDocument({ size: "A4", margin: 46, info: { Title: "Rekap Aspirasi Renungan Ambalan", Author: "Renungan Ambalan" } });
  const chunks: Buffer[] = [];
  const finished = new Promise<Buffer>((resolve, reject) => {
    document.on("data", (chunk: Buffer) => chunks.push(chunk));
    document.on("end", () => resolve(Buffer.concat(chunks)));
    document.on("error", reject);
  });
  document.fontSize(17).fillColor("#263b36").text("Rekap Aspirasi Renungan Ambalan");
  document.moveDown(0.3).fontSize(9).fillColor("#66736b").text(`Dikelompokkan berdasarkan ${groupLabels[group]} · ${rows.length} aspirasi · ${stamp}`);
  document.moveDown(0.8);
  for (const row of rows) {
    if (document.y > 700) document.addPage();
    document.fontSize(9).fillColor("#263b36").text(`${row.group} · ${row.category} · ${row.created}`, { continued: false });
    document.fontSize(8).fillColor("#69746c").text(`Pengirim: ${row.sender} · Tujuan: ${row.target} · Status: ${row.status}`);
    document.moveDown(0.25).fontSize(9).fillColor("#38463d").text(row.message, { lineGap: 2 });
    if (row.expectation) document.moveDown(0.15).fontSize(8).fillColor("#657068").text(`Harapan: ${row.expectation}`);
    document.moveDown(0.5).strokeColor("#e7e9e3").moveTo(46, document.y).lineTo(550, document.y).stroke().moveDown(0.6);
  }
  if (!rows.length) document.fontSize(10).fillColor("#657068").text("Belum ada aspirasi untuk direkap.");
  document.end();
  const buffer = await finished;
  return new NextResponse(new Uint8Array(buffer), { headers: { ...baseHeaders, "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="renungan-ambalan-${stamp}.pdf"` } });
}
