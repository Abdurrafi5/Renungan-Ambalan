import { PrismaClient } from "@prisma/client";
import { secureMySqlUrl } from "../lib/db/secure-url";

const prisma = new PrismaClient({ datasourceUrl: secureMySqlUrl() });

async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Initial admin email is not configured correctly.");
  }

  await prisma.admin.upsert({
    where: { email },
    update: {},
    create: { email, name: "Admin Renungan Ambalan", isActive: true },
  });
  console.info("Initial administrator allowlist is ready.");
}

main()
  .catch((error) => {
    console.error("Admin bootstrap failed.", error instanceof Error ? error.message : "Unknown error.");
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
