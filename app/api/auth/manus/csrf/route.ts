import { createHmac, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  const secret = process.env.MANUS_JWT_SECRET;
  if (!secret) return NextResponse.json({ error: "Sesi keamanan belum tersedia." }, { status: 503, headers: { "Cache-Control": "no-store, private" } });

  const issuedAt = Math.floor(Date.now() / 1000).toString();
  const nonce = randomBytes(24).toString("base64url");
  const payload = `v1.${issuedAt}.${nonce}`;
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return NextResponse.json({ token: `${payload}.${signature}` }, { headers: { "Cache-Control": "no-store, private" } });
}
