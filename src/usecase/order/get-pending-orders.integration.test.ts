import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getPendingOrders } from "./get-pending-orders";

it("受付済みの注文だけを注文番号順に取得する", async () => {
  const bean = await prisma.bean.create({
    data: { name: "注文テスト豆", shopName: "店", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  const first = await prisma.order.create({
    data: { beanId: bean.id },
    select: { id: true },
  });

  await prisma.order.create({
    data: { beanId: bean.id, status: "BREWING" },
    select: { id: true },
  });

  await prisma.order.create({
    data: { beanId: bean.id, status: "COMPLETED" },
    select: { id: true },
  });

  await prisma.order.create({
    data: { beanId: bean.id, status: "CANCELLED" },
    select: { id: true },
  });

  const last = await prisma.order.create({
    data: { beanId: bean.id },
    select: { id: true },
  });

  const orders = await getPendingOrders(prisma);

  expect(orders.map((order) => order.id)).toEqual([first.id, last.id]);

  expect(orders[0].bean.name).toBe("注文テスト豆");
});

afterAll(async () => {
  await prisma.$disconnect();
});
