import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 売り切れていない豆の注文を1杯分作成する。
 */
export async function createPendingOrder(
  prisma: PrismaClient,
  beanId: bigint,
  sessionId: bigint | null = null,
) {
  return prisma.$transaction(async (tx) => {
    if (sessionId !== null) {
      const sessions = await tx.$queryRaw<
        { scheduledAt: Date; cancelledAt: Date | null }[]
      >`
        SELECT scheduled_at AS "scheduledAt", cancelled_at AS "cancelledAt"
        FROM brew_sessions WHERE id = ${sessionId}::bigint FOR UPDATE
      `;

      const session = sessions[0];

      const { start, end } = getJapanDayRange(new Date());

      if (
        !session ||
        session.cancelledAt ||
        session.scheduledAt < start ||
        session.scheduledAt >= end
      ) {
        return null;
      }
    }

    const menu = await tx.menu.findUnique({
      where: { type: "DRIP" },
      select: { id: true },
    });

    const beans = await tx.$queryRaw<{ id: bigint }[]>`
      SELECT id FROM beans WHERE id = ${beanId}::bigint AND is_sold_out = false FOR UPDATE
    `;

    if (beans.length === 0) {
      return null;
    }

    return tx.order.create({
      data: { beanId, menuId: menu?.id, brewSessionId: sessionId },
      select: { orderNumber: true },
    });
  });
}
