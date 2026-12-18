/**
 * Supabaseのセッションプーラー向けに証明書検証付きの接続URLを作る。
 */
export function getProductionMigrationUrl(databaseUrl, caPath) {
  if (!databaseUrl || !caPath) {
    throw new Error("本番DBの接続設定を確認してください。");
  }

  let url;

  try {
    url = new URL(databaseUrl);
  } catch {
    throw new Error("本番DB接続URLの形式を確認してください。");
  }

  const validProtocol = ["postgres:", "postgresql:"].includes(url.protocol);

  const validHost = url.hostname.endsWith(".pooler.supabase.com");

  const validUser = /^postgres\.[a-z0-9]{20}$/.test(url.username);

  if (
    !validProtocol ||
    !validHost ||
    !validUser ||
    !url.password ||
    url.port !== "5432" ||
    url.pathname !== "/postgres" ||
    url.hash
  ) {
    throw new Error("本番Supabaseのセッションプーラーを確認してください。");
  }

  url.search = "";

  url.searchParams.set("schema", "public");

  url.searchParams.set("sslmode", "require");

  url.searchParams.set("sslaccept", "strict");

  url.searchParams.set("sslcert", caPath);

  return url.toString();
}
