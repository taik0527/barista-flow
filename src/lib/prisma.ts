import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

const state = globalThis as typeof globalThis & { prisma?: PrismaClient };

if (!process.env.DATABASE_URL) {
  throw new Error("DB接続設定がありません。");
}

/**
 * サーバープロセス内で共有するPrismaクライアント。
 */
export const prisma =
  state.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

state.prisma = prisma;
