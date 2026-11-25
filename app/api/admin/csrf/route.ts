import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Tidak berwenang." }, { status: 401 });
  const token = randomBytes(32).toString("base64url");
  const response = NextResponse.json({ token }, { headers: { "Cache-Control": "no-store, private" } });
  response.cookies.set("ra_admin_csrf", token, { httpOnly: true, secure: true, sameSite: "none", path: "/api/admin", maxAge: 60 * 30 });
  return response;
}
