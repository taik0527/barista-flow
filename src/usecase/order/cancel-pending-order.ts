import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 受付済みの注文だけをキャンセルし、変更できた件数を返す。
 */
export async function cancelPendingOrder(
  prisma: PrismaClient,
  orderId: bigint,
) {
  return prisma.order.updateMany({
    where: { id: orderId, status: "PENDING" },
    data: {
      status: "CANCELLED",
      cancelReason: "BARISTA",
      cancelledAt: new Date(),
    },
  });
}
