import { spawnSync } from "node:child_process";

const rawUrl = process.env.DATABASE_URL;
if (!rawUrl) {
  console.error("DATABASE_URL is not available to this command.");
  process.exit(1);
}

let secureUrl;
try {
  const url = new URL(rawUrl);
  if (url.protocol !== "mysql:") throw new Error("Unsupported database protocol.");
  url.searchParams.set("sslaccept", "strict");
  secureUrl = url.toString();
} catch {
  console.error("DATABASE_URL is not a valid MySQL URL.");
  process.exit(1);
}

const [program, ...args] = process.argv.slice(2);
if (!program || !["prisma", "tsx"].includes(program)) {
  console.error("Usage: node scripts/prisma-with-tls.mjs <prisma|tsx> <arguments...>");
  process.exit(1);
}

const result = spawnSync("pnpm", ["exec", program, ...args], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: secureUrl },
});

if (result.error) {
  console.error("The database command could not be started.");
  process.exit(1);
}
process.exit(result.status ?? 1);
