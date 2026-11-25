import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
const STATE_COOKIE = "ra_oauth_state";

function isValidCsrfToken(token: string, secret: string) {
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1" || !/^\d+$/.test(parts[1]) || !/^[A-Za-z0-9_-]{32}$/.test(parts[2])) return false;
  const issuedAt = Number(parts[1]);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(issuedAt) || issuedAt > now + 60 || now - issuedAt > 600) return false;
  const expected = createHmac("sha256", secret).update(parts.slice(0, 3).join(".")).digest();
  const supplied = Buffer.from(parts[3], "base64url");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function POST(request: Request) {
  const portal = process.env.MANUS_OAUTH_PORTAL_URL;
  const appId = process.env.MANUS_PROJECT_ID;
  const csrfSecret = process.env.MANUS_JWT_SECRET;
  if (!portal || !appId) return NextResponse.json({ error: "Login admin belum tersedia." }, { status: 503, headers: { "Cache-Control": "no-store, private" } });
  if (!csrfSecret) return NextResponse.json({ error: "Sesi keamanan belum tersedia." }, { status: 503, headers: { "Cache-Control": "no-store, private" } });

  try {
    const body = await request.json() as { origin?: unknown; csrfToken?: unknown };
    if (typeof body.origin !== "string" || typeof body.csrfToken !== "string") throw new Error("invalid-body");
    const origin = new URL(body.origin);
    const requestOrigin = request.headers.get("origin");
    if (origin.protocol !== "https:") throw new Error("origin-protocol");
    if (origin.origin !== body.origin) throw new Error("origin-format");
    const internalUrl = new URL(request.url);
    let isLoopbackProxyOrigin = false;
    if (requestOrigin) {
      try {
        const parsedRequestOrigin = new URL(requestOrigin);
        const loopbackHosts = ["127.0.0.1", "localhost", "[::1]"];
        isLoopbackProxyOrigin = parsedRequestOrigin.protocol === "http:" &&
          loopbackHosts.includes(parsedRequestOrigin.hostname) &&
          parsedRequestOrigin.port === internalUrl.port &&
          [...loopbackHosts, "0.0.0.0"].includes(internalUrl.hostname);
      } catch { isLoopbackProxyOrigin = false; }
    }
    if (requestOrigin && requestOrigin !== "null" && requestOrigin !== origin.origin && !isLoopbackProxyOrigin) throw new Error("request-origin-mismatch");
    if (!isValidCsrfToken(body.csrfToken, csrfSecret)) throw new Error("csrf");

    const nonce = randomBytes(32).toString("base64url");
    const redirectUri = new URL("/api/auth/manus/callback", origin).toString();
    const state = Buffer.from(JSON.stringify({ redirectUri, nonce }), "utf8").toString("base64");
    const authorization = new URL("/app-auth", portal);
    authorization.searchParams.set("appId", appId);
    authorization.searchParams.set("redirectUri", redirectUri);
    authorization.searchParams.set("state", state);
    authorization.searchParams.set("responseType", "code");

    const response = NextResponse.json({ authorizationUrl: authorization.toString() }, { headers: { "Cache-Control": "no-store, private" } });
    response.cookies.set(STATE_COOKIE, Buffer.from(JSON.stringify({ state, nonce, redirectUri }), "utf8").toString("base64url"), { httpOnly: true, secure: true, sameSite: "none", path: "/api/auth/manus/callback", maxAge: 600 });
    return response;
  } catch {
    return NextResponse.json({ error: "Permintaan login tidak valid. Muat ulang halaman dan coba lagi." }, { status: 400, headers: { "Cache-Control": "no-store, private" } });
  }
}
