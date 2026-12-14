import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 再開できる抽出中の記録を取得する。
 */
export async function getCurrentBrew(prisma: PrismaClient) {
  return prisma.brew.findFirst({
    where: { completedAt: null },
    select: { id: true },
  });
}
