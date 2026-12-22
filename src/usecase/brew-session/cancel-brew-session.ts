import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 当日の回を中止し、受付済みの注文をまとめてキャンセルする。
 */
export async function cancelBrewSession(
  prisma: PrismaClient,
  id: bigint,
  now: Date,
  expectedPendingCount?: number,
) {
  const { start, end } = getJapanDayRange(now);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(7823413)`;

    const sessions = await tx.$queryRaw<{ id: bigint }[]>`
      SELECT id FROM brew_sessions
      WHERE id = ${id}::bigint
        AND scheduled_at >= ${start} AND scheduled_at < ${end}
        AND cancelled_at IS NULL
      FOR UPDATE
    `;

    if (sessions.length !== 1) {
      throw new Error("中止できる予定が見つかりません。");
    }

    await tx.brewSession.update({
      where: { id },
      data: { cancelledAt: now },
      select: { id: true },
    });

    const cancelledOrders = await tx.order.updateMany({
      where: { brewSessionId: id, status: "PENDING" },
      data: {
        status: "CANCELLED",
        cancelReason: "SESSION_CANCELLED",
        cancelledAt: now,
      },
    });

    if (
      expectedPendingCount !== undefined &&
      cancelledOrders.count !== expectedPendingCount
    ) {
      throw new Error("注文数が変わりました。確認し直してください。");
    }

    return { cancelledCount: cancelledOrders.count };
  });
}
