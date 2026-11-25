import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const token = randomBytes(32).toString("base64url");
  const response = NextResponse.json({ token }, { headers: { "Cache-Control": "no-store, private" } });
  response.cookies.set("ra_aspiration_csrf", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/api/aspirasi",
    maxAge: 60 * 30,
  });
  return response;
}
