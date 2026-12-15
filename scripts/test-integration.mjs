import "dotenv/config";

import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";

import pg from "pg";

const { Client } = pg;

/**
 * テスト専用DBを作成し、マイグレーションと結合テストを実行する。
 */
async function run() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URLを設定してください。");
  }

  const url = new URL(databaseUrl);

  const localHost = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);

  if (!localHost || url.port !== "54322" || url.pathname !== "/postgres") {
    throw new Error("結合テストはローカルSupabaseのDBでのみ実行できます。");
  }

  const name = `barista_flow_test_${randomBytes(12).toString("hex")}`;

  const admin = new Client({ connectionString: databaseUrl });

  await admin.connect();

  let created = false;

  try {
    await admin.query(`CREATE DATABASE "${name}"`);

    created = true;

    url.pathname = `/${name}`;

    const env = {
      ...process.env,
      DATABASE_URL: url.toString(),
      ORDER_DB_TEST: "1",
    };

    const migration = spawnSync("npx", ["prisma", "migrate", "deploy"], {
      env,
      stdio: "inherit",
    });

    if (migration.status !== 0) {
      throw new Error("テストDBのマイグレーションに失敗しました。");
    }

    const tests = spawnSync(
      "npx",
      ["vitest", "run", "--config", "vitest.integration.config.mts"],
      { env, stdio: "inherit" },
    );

    if (tests.status !== 0) {
      throw new Error("DB結合テストに失敗しました。");
    }
  } finally {
    if (created) {
      await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);
    }

    await admin.end();
  }
}

await run();
