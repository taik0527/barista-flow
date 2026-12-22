import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * バリスタが注文を追加できる当日の回を取得する。
 */
export async function getOrderableBaristaSessions(
  prisma: PrismaClient,
  now: Date,
) {
  const { start, end } = getJapanDayRange(now);

  return prisma.brewSession.findMany({
    where: { scheduledAt: { gte: start, lt: end }, cancelledAt: null },
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    select: { id: true, scheduledAt: true },
  });
}
