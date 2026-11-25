import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT } from "jose";
import { prisma } from "@/lib/db/prisma";
import { adminSessionCookieName } from "@/lib/auth/admin";

export const dynamic = "force-dynamic";
const STATE_COOKIE = "ra_oauth_state";

function decodeBase64Json(value: string) {
  return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as Record<string, unknown>;
}

async function platformPost<T>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "connect-protocol-version": "1" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("PLATFORM_AUTH_FAILED");
  const result = (await response.json()) as T & { error?: unknown };
  if (result.error) throw new Error("PLATFORM_AUTH_FAILED");
  return result;
}

function clearState(response: NextResponse) {
  response.cookies.set(STATE_COOKIE, "", { httpOnly: true, secure: true, sameSite: "none", path: "/api/auth/manus/callback", maxAge: 0 });
  response.headers.set("Cache-Control", "no-store, private");
  return response;
}

function authError(key: "oauth" | "not-admin") {
  return new NextResponse(null, { status: 303, headers: { Location: `/admin/login?error=${key}`, "Cache-Control": "no-store, private" } });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const savedState = (await cookies()).get(STATE_COOKIE)?.value;
  if (!code || !state || !savedState) return clearState(authError("oauth"));

  let stateRecord: Record<string, unknown>;
  let callbackState: Record<string, unknown>;
  try {
    stateRecord = decodeBase64Json(savedState);
    callbackState = JSON.parse(Buffer.from(state, "base64").toString("utf8")) as Record<string, unknown>;
  } catch {
    return clearState(authError("oauth"));
  }

  if (
    state !== stateRecord.state ||
    typeof stateRecord.nonce !== "string" ||
    typeof callbackState.nonce !== "string" ||
    callbackState.nonce !== stateRecord.nonce ||
    callbackState.redirectUri !== stateRecord.redirectUri ||
    typeof stateRecord.redirectUri !== "string"
  ) return clearState(authError("oauth"));

  const appId = process.env.MANUS_PROJECT_ID;
  const apiBase = process.env.MANUS_OAUTH_API_URL;
  const jwtSecret = process.env.MANUS_JWT_SECRET;
  if (!appId || !apiBase || !jwtSecret) return clearState(authError("oauth"));

  let redirectUri: URL;
  try {
    redirectUri = new URL(stateRecord.redirectUri);
    if (!redirectUri.pathname.endsWith("/api/auth/manus/callback") || !["https:", "http:"].includes(redirectUri.protocol)) throw new Error("invalid");
    if (redirectUri.protocol === "http:" && !["localhost", "127.0.0.1"].includes(redirectUri.hostname)) throw new Error("invalid");
  } catch {
    return clearState(authError("oauth"));
  }

  try {
    const base = apiBase.replace(/\/+$/, "");
    const token = await platformPost<{ accessToken?: string }>(
      `${base}/webdev.v1.WebDevAuthPublicService/ExchangeToken`,
      { clientId: appId, grantType: "authorization_code", code, redirectUri: redirectUri.toString() },
    );
    if (!token.accessToken) throw new Error("TOKEN_MISSING");

    const identity = await platformPost<{ openId?: string; name?: string; email?: string }>(
      `${base}/webdev.v1.WebDevAuthPublicService/GetUserInfo`,
      { accessToken: token.accessToken },
    );
    if (!identity.openId || !identity.email || !identity.name) throw new Error("IDENTITY_INCOMPLETE");

    const admin = await prisma.admin.findUnique({ where: { email: identity.email.trim().toLowerCase() } });
    if (!admin?.isActive || (admin.oauthOpenId && admin.oauthOpenId !== identity.openId)) return clearState(authError("not-admin"));

    if (!admin.oauthOpenId) {
      const linked = await prisma.admin.updateMany({
        where: { id: admin.id, oauthOpenId: null, isActive: true },
        data: { oauthOpenId: identity.openId, name: identity.name.slice(0, 120) },
      });
      if (linked.count !== 1) throw new Error("ADMIN_LINK_CONFLICT");
    }

    const session = await new SignJWT({ appId, openId: identity.openId, name: identity.name.slice(0, 120) })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setIssuedAt()
      .setExpirationTime("8h")
      .sign(new TextEncoder().encode(jwtSecret));

    const response = NextResponse.redirect(new URL("/admin", redirectUri));
    response.cookies.set(adminSessionCookieName, session, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: 8 * 60 * 60,
    });
    return clearState(response);
  } catch {
    return clearState(authError("oauth"));
  }
}
