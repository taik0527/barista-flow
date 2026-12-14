import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

const state = globalThis as typeof globalThis & { prisma?: PrismaClient };

if (!process.env.DATABASE_URL) {
  throw new Error("DB接続設定がありません。");
}

const databaseUrl = process.env.DATABASE_URL;

const databaseCaCert = process.env.DATABASE_CA_CERT;

if (databaseCaCert) {
  const url = new URL(databaseUrl);

  const sslParameters = ["sslmode", "sslcert", "sslrootcert", "sslkey"];

  const hasSslParameter = sslParameters.some((name) =>
    url.searchParams.has(name),
  );

  if (hasSslParameter) {
    throw new Error(
      "DATABASE_CA_CERTを使う場合、DATABASE_URLにSSL関連のパラメータを含めないでください。",
    );
  }
}

/**
 * サーバープロセス内で共有するPrismaクライアント。
 */
export const prisma =
  state.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString: databaseUrl,
      max: 1,
      ...(databaseCaCert
        ? { ssl: { ca: databaseCaCert, rejectUnauthorized: true } }
        : {}),
    }),
  });

state.prisma = prisma;
