import { expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { createBrewSessions } from "./create-brew-sessions";

const now = new Date("2026-12-22T00:00:00.000Z");

it("当日の回を複数登録し、同じ時刻の登録を拒否する", async () => {
  const morning = new Date("2026-12-22T02:00:00.000Z");

  const afternoon = new Date("2026-12-22T06:00:00.000Z");

  await createBrewSessions(prisma, [morning, afternoon], now);

  await expect(createBrewSessions(prisma, [afternoon], now)).rejects.toThrow(
    "同じ時刻の予定がすでにあります。",
  );

  expect(await prisma.brewSession.count()).toBe(2);
});

it("空、重複、当日以外の時刻は登録しない", async () => {
  const today = new Date("2026-12-22T02:00:00.000Z");

  const tomorrow = new Date("2026-12-22T15:00:00.000Z");

  for (const times of [[], [today, today], [today, tomorrow]]) {
    await expect(createBrewSessions(prisma, times, now)).rejects.toThrow(
      "当日の異なる時刻を指定してください。",
    );
  }

  expect(await prisma.brewSession.count()).toBe(0);
});

it("同じ時刻の登録が同時に行われても1回だけ作成する", async () => {
  const scheduledAt = new Date("2026-12-22T06:00:00.000Z");

  const results = await Promise.allSettled([
    createBrewSessions(prisma, [scheduledAt], now),
    createBrewSessions(prisma, [scheduledAt], now),
  ]);

  expect(
    results.filter((result) => result.status === "fulfilled"),
  ).toHaveLength(1);

  expect(results.filter((result) => result.status === "rejected")).toHaveLength(
    1,
  );

  expect(await prisma.brewSession.count()).toBe(1);
});
