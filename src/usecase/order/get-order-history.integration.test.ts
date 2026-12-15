import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getOrderHistory } from "./get-order-history";

it("完成・キャンセルした注文だけを受付日時と注文番号の新しい順に取得する", async () => {
  const bean = await prisma.bean.create({
    data: { name: "履歴テスト豆", shopName: "店", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  const older = new Date("2025-01-01T00:00:00Z");

  const newer = new Date("2025-01-02T00:00:00Z");

  const completed = await prisma.order.create({
    data: { beanId: bean.id, status: "COMPLETED", createdAt: older },
    select: { orderNumber: true },
  });

  const cancelled = await prisma.order.create({
    data: { beanId: bean.id, status: "CANCELLED", createdAt: newer },
    select: { orderNumber: true },
  });

  const sameTime = await prisma.order.create({
    data: { beanId: bean.id, status: "COMPLETED", createdAt: newer },
    select: { orderNumber: true },
  });

  await prisma.order.create({
    data: { beanId: bean.id, status: "PENDING" },
    select: { id: true },
  });

  await prisma.order.create({
    data: { beanId: bean.id, status: "BREWING" },
    select: { id: true },
  });

  const history = await getOrderHistory(prisma);

  expect(history.map((order) => order.orderNumber)).toEqual([
    sameTime.orderNumber,
    cancelled.orderNumber,
    completed.orderNumber,
  ]);

  expect(history[1].status).toBe("CANCELLED");
});

afterAll(async () => {
  await prisma.$disconnect();
});
