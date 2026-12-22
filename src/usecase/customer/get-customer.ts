import type { PrismaClient } from "@/generated/prisma/client";

/**
 * ブラウザのお客さんと受付中の注文を取得する。
 */
export async function getCustomer(prisma: PrismaClient, tokenHash: string) {
  return prisma.customer.findUnique({
    where: { tokenHash },
    select: {
      nickname: true,
      orders: {
        where: { status: { in: ["PENDING", "PREPARING", "BREWING"] } },
        select: { id: true },
        take: 1,
      },
    },
  });
}
