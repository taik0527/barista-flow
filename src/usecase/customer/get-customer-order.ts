import type { PrismaClient } from "@/generated/prisma/client";

/**
 * ブラウザのお客さんと注文履歴を取得する。
 */
export async function getCustomerOrder(
  prisma: PrismaClient,
  tokenHash: string,
) {
  return prisma.customer.findUnique({
    where: { tokenHash },
    select: {
      nickname: true,
      orders: {
        orderBy: { orderNumber: "desc" },
        select: {
          id: true,
          orderNumber: true,
          createdAt: true,
          status: true,
          cancelReason: true,
          bean: { select: { name: true } },
          brewSession: { select: { scheduledAt: true } },
        },
      },
    },
  });
}
