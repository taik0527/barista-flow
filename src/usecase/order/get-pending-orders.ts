import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 受付済みの注文一覧を取得する。
 */
export async function getPendingOrders(prisma: PrismaClient) {
  return prisma.order.findMany({
    where: { status: "PENDING" },
    orderBy: { orderNumber: "asc" },
    select: {
      id: true,
      beanId: true,
      brewSessionId: true,
      type: true,
      temperature: true,
      orderNumber: true,
      createdAt: true,
      bean: { select: { name: true } },
      brewSession: { select: { scheduledAt: true } },
      customer: { select: { nickname: true } },
    },
  });
}
