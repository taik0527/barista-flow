import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 完成またはキャンセルした注文を新しい順に取得する。
 */
export async function getOrderHistory(prisma: PrismaClient) {
  return prisma.order.findMany({
    where: { status: { in: ["COMPLETED", "CANCELLED"] } },
    orderBy: [{ createdAt: "desc" }, { orderNumber: "desc" }],
    select: {
      orderNumber: true,
      createdAt: true,
      status: true,
      customer: { select: { nickname: true } },
      bean: { select: { name: true } },
      brewOrder: {
        select: { brewId: true, brew: { select: { beanName: true } } },
      },
    },
  });
}
