import { expect, it } from "vitest";

import { getProductionMigrationUrl } from "./production-migration-url.mjs";

const databaseUrl =
  "postgresql://postgres.abcdefghijklmnopqrst:test-password@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres";

it("セッションプーラーに証明書を検証して接続する", () => {
  const url = new URL(
    getProductionMigrationUrl(`${databaseUrl}?sslmode=disable`, "/tmp/ca.pem"),
  );

  expect(url.searchParams.get("sslmode")).toBe("require");

  expect(url.searchParams.get("sslaccept")).toBe("strict");

  expect(url.searchParams.get("sslcert")).toBe("/tmp/ca.pem");
});

it("トランザクションプーラーや別の接続先を受け付けない", () => {
  expect(() =>
    getProductionMigrationUrl(
      databaseUrl.replace(":5432/", ":6543/"),
      "/tmp/ca.pem",
    ),
  ).toThrow();

  expect(() =>
    getProductionMigrationUrl(
      databaseUrl.replace(
        "aws-0-ap-northeast-1.pooler.supabase.com",
        "localhost",
      ),
      "/tmp/ca.pem",
    ),
  ).toThrow();
});

it("不正なURLのエラーに入力された接続情報を含めない", () => {
  expect(() =>
    getProductionMigrationUrl("invalid-test-password", "/tmp/ca.pem"),
  ).toThrow("本番DB接続URLの形式を確認してください。");
});
