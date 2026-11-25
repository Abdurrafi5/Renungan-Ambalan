export function secureMySqlUrl(rawUrl = process.env.DATABASE_URL) {
  if (!rawUrl) throw new Error("DATABASE_URL is not configured.");
  const url = new URL(rawUrl);
  if (url.protocol !== "mysql:") throw new Error("The configured database must use MySQL.");
  url.searchParams.set("sslaccept", "strict");
  return url.toString();
}
