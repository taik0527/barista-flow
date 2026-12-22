import { expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { cancelBrewSession } from "@/usecase/brew-session/cancel-brew-session";
import { cancelCustomerOrder } from "./cancel-customer-order";
import { createCustomerOrder } from "./create-customer-order";
import { expireCustomerOrders } from "./expire-customer-orders";

const now = new Date("2026-12-22T00:00:00.000Z");

/**
 * お客さんが注文できる回・メニュー・豆を登録する。
 */
async function createFixture() {
  const bean = await prisma.bean.create({
    data: { name: "豆", shopName: "店舗", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  const menu = await prisma.menu.create({
    data: { type: "DRIP", beans: { create: { beanId: bean.id } } },
    select: { id: true },
  });

  const session = await prisma.brewSession.create({
    data: { scheduledAt: new Date("2026-12-22T02:00:00.000Z") },
    select: { id: true },
  });

  return { beanId: bean.id, menuId: menu.id, sessionId: session.id };
}

it("初回注文時にお客さんと注文をまとめて保存する", async () => {
  const fixture = await createFixture();

  const result = await createCustomerOrder(
    prisma,
    { ...fixture, tokenHash: "first-customer", nickname: "コーヒー好き" },
    now,
  );

  expect(result.status).toBe("success");

  const customer = await prisma.customer.findUniqueOrThrow({
    where: { tokenHash: "first-customer" },
    select: {
      nickname: true,
      orders: {
        select: {
          beanId: true,
          menuId: true,
          brewSessionId: true,
          type: true,
          temperature: true,
        },
      },
    },
  });

  expect(customer.nickname).toBe("コーヒー好き");

  expect(customer.orders).toEqual([
    {
      beanId: fixture.beanId,
      menuId: fixture.menuId,
      brewSessionId: fixture.sessionId,
      type: "DRIP",
      temperature: "HOT",
    },
  ]);
});

it("中止・締切済みの回や売り切れの豆ではお客さんも作らない", async () => {
  const fixture = await createFixture();

  const input = { ...fixture, tokenHash: "customer", nickname: "お客さん" };

  const past = await createCustomerOrder(
    prisma,
    input,
    new Date("2026-12-22T02:00:00.000Z"),
  );

  expect(past).toEqual({ status: "session-unavailable" });

  await prisma.bean.update({
    where: { id: fixture.beanId },
    data: { isSoldOut: true },
    select: { id: true },
  });

  const soldOut = await createCustomerOrder(prisma, input, now);

  expect(soldOut).toEqual({ status: "bean-unavailable" });

  expect(await prisma.customer.count()).toBe(0);
});

it("同じお客さんの同時注文は1件だけ受け付け、本人だけが取り消せる", async () => {
  const fixture = await createFixture();

  const input = {
    ...fixture,
    tokenHash: "same-customer",
    nickname: "お客さん",
  };

  const results = await Promise.all([
    createCustomerOrder(prisma, input, now),
    createCustomerOrder(prisma, input, now),
  ]);

  expect(results.map((result) => result.status).sort()).toEqual([
    "already-ordered",
    "success",
  ]);

  const order = await prisma.order.findFirstOrThrow({ select: { id: true } });

  expect(
    (await cancelCustomerOrder(prisma, "other-customer", order.id)).count,
  ).toBe(0);

  expect(
    (await cancelCustomerOrder(prisma, input.tokenHash, order.id)).count,
  ).toBe(1);

  const saved = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    select: { status: true, cancelReason: true },
  });

  expect(saved).toEqual({ status: "CANCELLED", cancelReason: "CUSTOMER" });
});

it("前日以前の受付済みだけを期限切れにし、準備中は残す", async () => {
  const fixture = await createFixture();

  const oldSession = await prisma.brewSession.create({
    data: { scheduledAt: new Date("2026-12-21T06:00:00.000Z") },
    select: { id: true },
  });

  await prisma.order.createMany({
    data: [
      {
        beanId: fixture.beanId,
        brewSessionId: oldSession.id,
        status: "PENDING",
      },
      {
        beanId: fixture.beanId,
        brewSessionId: oldSession.id,
        status: "PREPARING",
      },
      {
        beanId: fixture.beanId,
        brewSessionId: fixture.sessionId,
        status: "PENDING",
      },
    ],
  });

  await expireCustomerOrders(prisma, now);

  const orders = await prisma.order.findMany({
    orderBy: { orderNumber: "asc" },
    select: { status: true, cancelReason: true },
  });

  expect(orders).toEqual([
    { status: "CANCELLED", cancelReason: "EXPIRED" },
    { status: "PREPARING", cancelReason: null },
    { status: "PENDING", cancelReason: null },
  ]);
});

it("回の中止と注文確定が同時でも中止した回に受付済み注文を残さない", async () => {
  const fixture = await createFixture();

  await Promise.all([
    cancelBrewSession(prisma, fixture.sessionId, now),
    createCustomerOrder(
      prisma,
      { ...fixture, tokenHash: "racing-customer", nickname: "お客さん" },
      now,
    ),
  ]);

  const pending = await prisma.order.count({
    where: { brewSessionId: fixture.sessionId, status: "PENDING" },
  });

  expect(pending).toBe(0);
});
