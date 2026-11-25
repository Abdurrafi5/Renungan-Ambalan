import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await getCurrentAdmin()) return NextResponse.json({ error: "Tidak berwenang." }, { status: 401, headers: { "Cache-Control": "no-store, private" } });
  const token = randomBytes(32).toString("base64url");
  const response = NextResponse.json({ token }, { headers: { "Cache-Control": "no-store, private" } });
  response.cookies.set("ra_logout_csrf", token, { httpOnly: true, secure: true, sameSite: "none", path: "/api/auth/manus/logout", maxAge: 1800 });
  return response;
}
