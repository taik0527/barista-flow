import type { PrismaClient } from "@/generated/prisma/client";

import { getJapanDayRange } from "@/domain/brew-session/day";

/**
 * 当日より前に予定があった直近の日の回を中止分も含めて取得する。
 */
export async function getPreviousBrewSessions(prisma: PrismaClient, now: Date) {
  const { start: todayStart } = getJapanDayRange(now);

  const previous = await prisma.brewSession.findFirst({
    where: { scheduledAt: { lt: todayStart } },
    orderBy: { scheduledAt: "desc" },
    select: { scheduledAt: true },
  });

  if (!previous) {
    return [];
  }

  const { start, end } = getJapanDayRange(previous.scheduledAt);

  const sessions = await prisma.brewSession.findMany({
    where: { scheduledAt: { gte: start, lt: end } },
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    select: { scheduledAt: true },
  });

  const seen = new Set<number>();

  return sessions.filter((session) => {
    const time = session.scheduledAt.getTime();

    const alreadyIncluded = seen.has(time);

    if (alreadyIncluded) {
      return false;
    }

    seen.add(time);

    return true;
  });
}
