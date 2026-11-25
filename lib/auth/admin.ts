import "server-only";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/db/prisma";

const SESSION_COOKIE = "webdev_app_session";

function platformSecret() {
  const value = process.env.MANUS_JWT_SECRET;
  if (!value) throw new Error("Platform session verification is unavailable.");
  return new TextEncoder().encode(value);
}

export async function getCurrentAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const appId = process.env.MANUS_PROJECT_ID;
  if (!token || !appId) return null;

  try {
    const { payload } = await jwtVerify(token, platformSecret(), { algorithms: ["HS256"] });
    if (payload.appId !== appId || typeof payload.openId !== "string" || payload.openId.length > 191) return null;
    return await prisma.admin.findFirst({
      where: { oauthOpenId: payload.openId, isActive: true },
      select: { id: true, name: true, email: true },
    });
  } catch {
    return null;
  }
}

export async function requireCurrentAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("ADMIN_UNAUTHORIZED");
  return admin;
}

export const adminSessionCookieName = SESSION_COOKIE;
