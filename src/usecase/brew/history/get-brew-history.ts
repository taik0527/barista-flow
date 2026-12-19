import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 完成した抽出を新しい順に取得する。
 */
export async function getBrewHistory(prisma: PrismaClient) {
  return prisma.brew.findMany({
    where: { completedAt: { not: null } },
    orderBy: [{ completedAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      completedAt: true,
      startedAt: true,
      roastDate: true,
      beanName: true,
      recipeName: true,
      orders: {
        select: { order: { select: { orderNumber: true } } },
        orderBy: { order: { orderNumber: "asc" } },
      },
    },
  });
}
