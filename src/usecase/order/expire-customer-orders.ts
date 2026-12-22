import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 前日以前の回に残る受付済み注文をキャンセルする。
 */
export async function expireCustomerOrders(prisma: PrismaClient, now: Date) {
  const { start } = getJapanDayRange(now);

  return prisma.order.updateMany({
    where: {
      status: "PENDING",
      brewSession: { scheduledAt: { lt: start } },
    },
    data: { status: "CANCELLED", cancelReason: "EXPIRED", cancelledAt: now },
  });
}
