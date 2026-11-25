import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminSessionCookieName, getCurrentAdmin } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
function matches(a: string, b: string) { const x = Buffer.from(a); const y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); }

export async function POST(request: Request) {
  if (!await getCurrentAdmin()) return NextResponse.json({ error: "Tidak berwenang." }, { status: 401, headers: { "Cache-Control": "no-store, private" } });
  let body: { origin?: unknown; csrfToken?: unknown };
  try { body = await request.json() as { origin?: unknown; csrfToken?: unknown }; } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
  const requestOrigin = request.headers.get("origin");
  if (typeof body.origin !== "string" || typeof body.csrfToken !== "string" || (requestOrigin && requestOrigin !== "null" && requestOrigin !== body.origin)) return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
  try {
    const origin = new URL(body.origin);
    if (origin.protocol !== "https:" || origin.origin !== body.origin) return NextResponse.json({ error: "Asal permintaan tidak valid." }, { status: 403 });
  } catch { return NextResponse.json({ error: "Asal permintaan tidak valid." }, { status: 403 }); }
  const cookieToken = (await cookies()).get("ra_logout_csrf")?.value;
  if (!cookieToken || !matches(cookieToken, body.csrfToken)) return NextResponse.json({ error: "Token keamanan kedaluwarsa. Muat ulang halaman." }, { status: 403 });
  const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store, private" } });
  response.cookies.set(adminSessionCookieName, "", { httpOnly: true, secure: true, sameSite: "none", path: "/", maxAge: 0 });
  response.cookies.set("ra_logout_csrf", "", { httpOnly: true, secure: true, sameSite: "none", path: "/api/auth/manus/logout", maxAge: 0 });
  return response;
}
