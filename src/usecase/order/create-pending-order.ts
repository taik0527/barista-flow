import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 売り切れていない豆の注文を1杯分作成する。
 */
export async function createPendingOrder(prisma: PrismaClient, beanId: bigint) {
  return prisma.$transaction(async (tx) => {
    const beans = await tx.$queryRaw<{ id: bigint }[]>`
      SELECT id FROM beans WHERE id = ${beanId}::bigint AND is_sold_out = false FOR UPDATE
    `;

    if (beans.length === 0) {
      return null;
    }

    return tx.order.create({
      data: { beanId },
      select: { orderNumber: true },
    });
  });
}
