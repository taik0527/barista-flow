import { spawnSync } from "node:child_process";
import { X509Certificate } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getProductionMigrationUrl } from "./production-migration-url.mjs";

/**
 * 証明書を使って本番DBにマイグレーションを適用する。
 */
function run() {
  const databaseUrl = process.env.PRODUCTION_DATABASE_URL;

  const certificate = process.env.PRODUCTION_DATABASE_CA_CERT;

  if (!databaseUrl || !certificate) {
    throw new Error("本番マイグレーション用の接続設定を確認してください。");
  }

  try {
    new X509Certificate(certificate);
  } catch {
    throw new Error("本番DBのCA証明書を確認してください。");
  }

  const temporaryDirectory = mkdtempSync(join(tmpdir(), "barista-migration-"));

  try {
    const caPath = join(temporaryDirectory, "supabase-ca.pem");

    const verifiedUrl = getProductionMigrationUrl(databaseUrl, caPath);

    writeFileSync(caPath, certificate, { mode: 0o600 });

    const migration = spawnSync("npx", ["prisma", "migrate", "deploy"], {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: verifiedUrl },
    });

    if (migration.status !== 0) {
      throw new Error("本番DBのマイグレーションに失敗しました。");
    }
  } finally {
    rmSync(temporaryDirectory, { recursive: true, force: true });
  }
}

run();
