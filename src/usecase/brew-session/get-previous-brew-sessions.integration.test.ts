import { expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { getPreviousBrewSessions } from "./get-previous-brew-sessions";
import { getTodayBrewSessions } from "./get-today-brew-sessions";

it("前回予定のあった日を選び、中止した回も含めて時刻順に取得する", async () => {
  await prisma.brewSession.createMany({
    data: [
      { scheduledAt: new Date("2026-12-18T02:00:00.000Z") },
      { scheduledAt: new Date("2026-12-21T02:00:00.000Z") },
      {
        scheduledAt: new Date("2026-12-21T07:00:00.000Z"),
        cancelledAt: new Date("2026-12-21T06:00:00.000Z"),
      },
      { scheduledAt: new Date("2026-12-21T07:00:00.000Z") },
      { scheduledAt: new Date("2026-12-22T02:00:00.000Z") },
    ],
  });

  const now = new Date("2026-12-21T15:00:00.000Z");

  const previous = await getPreviousBrewSessions(prisma, now);

  expect(previous).toEqual([
    { scheduledAt: new Date("2026-12-21T02:00:00.000Z") },
    { scheduledAt: new Date("2026-12-21T07:00:00.000Z") },
  ]);

  const today = await getTodayBrewSessions(prisma, now);

  expect(today).toHaveLength(1);

  expect(today[0].scheduledAt).toEqual(new Date("2026-12-22T02:00:00.000Z"));
});

it("前日の予定がなければ初期時刻を返さない", async () => {
  const previous = await getPreviousBrewSessions(
    prisma,
    new Date("2026-12-21T15:00:00.000Z"),
  );

  expect(previous).toEqual([]);
});
