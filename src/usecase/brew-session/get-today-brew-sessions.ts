import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 日本時間の当日に予定された抽出の回を取得する。
 */
export async function getTodayBrewSessions(prisma: PrismaClient, now: Date) {
  const { start, end } = getJapanDayRange(now);

  return prisma.brewSession.findMany({
    where: { scheduledAt: { gte: start, lt: end } },
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      scheduledAt: true,
      cancelledAt: true,
      _count: { select: { orders: { where: { status: "PENDING" } } } },
    },
  });
}
