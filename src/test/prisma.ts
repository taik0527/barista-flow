import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

const databaseUrl = new URL(process.env.DATABASE_URL ?? "http://invalid");

const isLocal = ["127.0.0.1", "localhost", "[::1]"].includes(
  databaseUrl.hostname,
);

const isTestDatabase = /^\/hupro_coffee_test_[a-f0-9]{24}$/.test(
  databaseUrl.pathname,
);

if (
  process.env.ORDER_DB_TEST !== "1" ||
  !isLocal ||
  databaseUrl.port !== "54322" ||
  !isTestDatabase
) {
  throw new Error("分離されたローカルのテスト専用DBで実行してください。");
}

/**
 * テスト専用DBに接続するPrismaクライアント。
 */
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl.toString() }),
});
