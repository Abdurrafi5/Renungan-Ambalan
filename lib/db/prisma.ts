import { PrismaClient } from "@prisma/client";
import { secureMySqlUrl } from "@/lib/db/secure-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const log = process.env.NODE_ENV === "development" ? ["error", "warn"] as const : ["error"] as const;
const configuredUrl = process.env.DATABASE_URL ? secureMySqlUrl(process.env.DATABASE_URL) : undefined;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [...log],
    ...(configuredUrl ? { datasourceUrl: configuredUrl } : {}),
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
