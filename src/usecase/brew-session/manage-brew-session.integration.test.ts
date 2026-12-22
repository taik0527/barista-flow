import { expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { cancelBrewSession } from "./cancel-brew-session";
import { updateBrewSession } from "./update-brew-session";

const now = new Date("2026-12-22T01:00:00.000Z");

/**
 * 当日の抽出予定と注文用の豆を用意する。
 */
async function createFixture() {
  const bean = await prisma.bean.create({
    data: { name: "豆", shopName: "店舗", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  const session = await prisma.brewSession.create({
    data: { scheduledAt: new Date("2026-12-22T02:00:00.000Z") },
    select: { id: true },
  });

  return { beanId: bean.id, sessionId: session.id };
}

it("予定を変更しても注文の紐づきを維持する", async () => {
  const { beanId, sessionId } = await createFixture();

  const order = await prisma.order.create({
    data: { beanId, brewSessionId: sessionId },
    select: { id: true },
  });

  const scheduledAt = new Date("2026-12-22T07:00:00.000Z");

  await updateBrewSession(prisma, sessionId, scheduledAt, now);

  const saved = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    select: { brewSession: { select: { scheduledAt: true } } },
  });

  expect(saved.brewSession?.scheduledAt).toEqual(scheduledAt);
});

it("別の回と同じ時刻や当日以外の時刻への変更を拒否する", async () => {
  const { sessionId } = await createFixture();

  const existing = new Date("2026-12-22T07:00:00.000Z");

  await prisma.brewSession.create({ data: { scheduledAt: existing } });

  await expect(
    updateBrewSession(prisma, sessionId, existing, now),
  ).rejects.toThrow("同じ時刻の予定がすでにあります。");

  await expect(
    updateBrewSession(prisma, sessionId, new Date("2026-12-22T15:00:00Z"), now),
  ).rejects.toThrow("当日の時刻を指定してください。");

  const saved = await prisma.brewSession.findUniqueOrThrow({
    where: { id: sessionId },
    select: { scheduledAt: true },
  });

  expect(saved.scheduledAt).toEqual(new Date("2026-12-22T02:00:00.000Z"));
});

it("回の中止では受付済み注文だけをキャンセルし、準備中以降を残す", async () => {
  const { beanId, sessionId } = await createFixture();

  await prisma.order.createMany({
    data: [
      { beanId, brewSessionId: sessionId, status: "PENDING" },
      { beanId, brewSessionId: sessionId, status: "PREPARING" },
      { beanId, brewSessionId: sessionId, status: "BREWING" },
      { beanId, brewSessionId: sessionId, status: "COMPLETED" },
    ],
  });

  const result = await cancelBrewSession(prisma, sessionId, now);

  expect(result.cancelledCount).toBe(1);

  const orders = await prisma.order.findMany({
    where: { brewSessionId: sessionId },
    orderBy: { orderNumber: "asc" },
    select: { status: true, cancelReason: true, cancelledAt: true },
  });

  expect(orders).toEqual([
    {
      status: "CANCELLED",
      cancelReason: "SESSION_CANCELLED",
      cancelledAt: now,
    },
    { status: "PREPARING", cancelReason: null, cancelledAt: null },
    { status: "BREWING", cancelReason: null, cancelledAt: null },
    { status: "COMPLETED", cancelReason: null, cancelledAt: null },
  ]);

  await expect(cancelBrewSession(prisma, sessionId, now)).rejects.toThrow(
    "中止できる予定が見つかりません。",
  );
});

it("回の中止と注文の準備開始が競合しても一方だけが成立する", async () => {
  const { beanId, sessionId } = await createFixture();

  const order = await prisma.order.create({
    data: { beanId, brewSessionId: sessionId },
    select: { id: true },
  });

  const [cancelled, prepared] = await Promise.all([
    cancelBrewSession(prisma, sessionId, now),
    prisma.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: { status: "PREPARING" },
    }),
  ]);

  expect(cancelled.cancelledCount + prepared.count).toBe(1);

  const saved = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    select: { status: true, cancelReason: true },
  });

  if (cancelled.cancelledCount === 1) {
    expect(saved).toEqual({
      status: "CANCELLED",
      cancelReason: "SESSION_CANCELLED",
    });
  } else {
    expect(saved).toEqual({ status: "PREPARING", cancelReason: null });
  }
});

it("確認後に注文数が変わったら中止を取り消す", async () => {
  const { beanId, sessionId } = await createFixture();

  await prisma.order.create({
    data: { beanId, brewSessionId: sessionId },
    select: { id: true },
  });

  await expect(cancelBrewSession(prisma, sessionId, now, 0)).rejects.toThrow(
    "注文数が変わりました。確認し直してください。",
  );

  const session = await prisma.brewSession.findUniqueOrThrow({
    where: { id: sessionId },
    select: { cancelledAt: true, orders: { select: { status: true } } },
  });

  expect(session.cancelledAt).toBeNull();

  expect(session.orders).toEqual([{ status: "PENDING" }]);
});
