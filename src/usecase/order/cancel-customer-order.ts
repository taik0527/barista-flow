import type { PrismaClient } from "@/generated/prisma/client";

/**
 * 本人の受付済み注文だけをキャンセルする。
 */
export async function cancelCustomerOrder(
  prisma: PrismaClient,
  tokenHash: string,
  orderId: bigint,
) {
  return prisma.order.updateMany({
    where: { id: orderId, status: "PENDING", customer: { tokenHash } },
    data: {
      status: "CANCELLED",
      cancelReason: "CUSTOMER",
      cancelledAt: new Date(),
    },
  });
}
