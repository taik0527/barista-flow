import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 使用できるグラインダーを名前順に取得する。
 */
export async function getAvailableGrinders(prisma: PrismaClient) {
  return prisma.grinder.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}
