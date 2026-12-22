import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { servingsSchema } from "@/domain/brew/scale";
import { idSchema } from "@/schema/id";
import { getAvailableBeans } from "@/usecase/bean/get-available-beans";
import { getPendingOrders } from "@/usecase/order/get-pending-orders";
import { createBrew } from "@/usecase/brew/preparation/create-brew";
import { cancelPendingOrder } from "@/usecase/order/cancel-pending-order";
import { createPendingOrder } from "@/usecase/order/create-pending-order";

let beanId: bigint;

let soldOutBeanId: bigint;

let grinderId: bigint;

let dripperId: bigint;

let recipeId: bigint;

beforeEach(async () => {
  const bean = await prisma.bean.create({
    data: { name: "受付できる豆", shopName: "テスト店", roastLevel: "MEDIUM" },
    select: { id: true },
  });

  beanId = bean.id;

  const soldOutBean = await prisma.bean.create({
    data: {
      name: "売り切れの豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM",
      isSoldOut: true,
    },
    select: { id: true },
  });

  soldOutBeanId = soldOutBean.id;

  const grinder = await prisma.grinder.create({
    data: { name: "ミル" },
    select: { id: true },
  });

  grinderId = grinder.id;

  const dripper = await prisma.dripper.create({
    data: { name: "ドリッパー" },
    select: { id: true },
  });

  dripperId = dripper.id;

  const recipe = await prisma.recipe.create({
    data: {
      name: "レシピ",
      coffeeGrams: 14,
      defaultGrinderId: grinderId,
      defaultGrindSetting: 5,
      defaultWaterTemperature: 92,
      drawdownTargetSeconds: 120,
      pours: { create: [{ position: 1, startSeconds: 0, waterGrams: 224 }] },
    },
    select: { id: true },
  });

  recipeId = recipe.id;
});

it("安全な整数の範囲を超える豆IDも桁落ちせず注文できる", async () => {
  const textId = "9007199254740993";

  const beanId = idSchema.parse(textId);

  await prisma.bean.create({
    data: {
      id: beanId,
      name: "大きなIDの豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM",
    },
    select: { id: true },
  });

  const created = await createPendingOrder(prisma, beanId);

  const orders = await getPendingOrders(prisma);

  const order = orders.find(
    (item) => item.orderNumber === created?.orderNumber,
  );

  const beans = await getAvailableBeans(prisma);

  expect(order?.beanId).toBe(beanId);

  expect(beans.some((bean) => bean.id === beanId)).toBe(true);

  if (!order) {
    throw new Error("注文が見つかりません。");
  }

  expect((await cancelPendingOrder(prisma, order.id)).count).toBe(1);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("注文受付とキャンセル", () => {
  it("バリスタは当日の回に注文を追加できる", async () => {
    const session = await prisma.brewSession.create({
      data: { scheduledAt: new Date() },
      select: { id: true },
    });

    const order = await createPendingOrder(prisma, beanId, session.id);

    expect(order).not.toBeNull();

    const saved = await prisma.order.findUniqueOrThrow({
      where: { orderNumber: order!.orderNumber },
      select: { brewSessionId: true },
    });

    expect(saved.brewSessionId).toBe(session.id);
  });

  it("注文ごとに番号と受付日時を保存し、キャンセル後も番号を再利用しない", async () => {
    const first = await createPendingOrder(prisma, beanId);

    expect(first).not.toBeNull();

    const order = await prisma.order.findUniqueOrThrow({
      where: { orderNumber: first!.orderNumber },
      select: { id: true, status: true, createdAt: true },
    });

    expect(order.status).toBe("PENDING");

    expect(order.createdAt).toBeInstanceOf(Date);

    const cancelled = await cancelPendingOrder(prisma, order.id);

    expect(cancelled.count).toBe(1);

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true, cancelledAt: true },
    });

    expect(saved.status).toBe("CANCELLED");

    expect(saved.cancelledAt).toBeInstanceOf(Date);

    const next = await createPendingOrder(prisma, beanId);

    expect(next!.orderNumber).toBeGreaterThan(first!.orderNumber);
  });

  it("売り切れや存在しない豆は受け付けない", async () => {
    const soldOut = await createPendingOrder(prisma, soldOutBeanId);

    const missing = await createPendingOrder(
      prisma,
      BigInt("9223372036854775807"),
    );

    expect(soldOut).toBeNull();

    expect(missing).toBeNull();
  });

  it("受付済みでない注文はキャンセルできない", async () => {
    const order = await prisma.order.create({
      data: { beanId, status: "BREWING" },
      select: { id: true },
    });

    const result = await cancelPendingOrder(prisma, order.id);

    expect(result.count).toBe(0);

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      select: { status: true, cancelledAt: true },
    });

    expect(saved).toEqual({ status: "BREWING", cancelledAt: null });
  });

  it("異なる豆はまとめず、同じ豆の注文は換算した条件で抽出する", async () => {
    const otherBean = await prisma.bean.create({
      data: { name: "別の豆", shopName: "テスト店", roastLevel: "MEDIUM" },
      select: { id: true },
    });

    const first = await prisma.order.create({
      data: { beanId },
      select: { id: true },
    });

    const second = await prisma.order.create({
      data: { beanId },
      select: { id: true },
    });

    const other = await prisma.order.create({
      data: { beanId: otherBean.id },
      select: { id: true },
    });

    const conditions = {
      recipeId,
      grinderId,
      dripperId,
      servings: servingsSchema.parse(1.5),
      grind: 5,
      temperature: 92,
    };

    await expect(
      createBrew(prisma, { ...conditions, orderIds: [first.id, other.id] }),
    ).rejects.toThrow("同じ回・同じ豆の受付済み注文を選択してください。");

    const unchanged = await prisma.order.findUniqueOrThrow({
      where: { id: first.id },
      select: { status: true, brewOrder: { select: { brewId: true } } },
    });

    expect(unchanged).toEqual({ status: "PENDING", brewOrder: null });

    const brewId = await createBrew(prisma, {
      ...conditions,
      orderIds: [first.id, second.id],
    });

    const brew = await prisma.brew.findUniqueOrThrow({
      where: { id: brewId },
      select: {
        coffeeGrams: true,
        totalWaterGrams: true,
        orders: {
          select: { orderId: true, order: { select: { status: true } } },
        },
      },
    });

    expect(brew.coffeeGrams.toString()).toBe("21");

    expect(brew.totalWaterGrams.toString()).toBe("336");

    expect(brew.orders).toHaveLength(2);

    expect(brew.orders).toEqual(
      expect.arrayContaining([
        { orderId: first.id, order: { status: "PREPARING" } },
        { orderId: second.id, order: { status: "PREPARING" } },
      ]),
    );

    await prisma.brew.update({
      where: { id: brewId },
      data: { completedAt: new Date() },
      select: { id: true },
    });
  });

  it("抽出開始とキャンセルが競合しても両方が成功しない", async () => {
    for (let index = 0; index < 5; index += 1) {
      const order = await prisma.order.create({
        data: { beanId },
        select: { id: true },
      });

      const results = await Promise.allSettled([
        createBrew(prisma, {
          orderIds: [order.id],
          recipeId,
          grinderId,
          dripperId,
          servings: servingsSchema.parse(1),
          grind: 5,
          temperature: 92,
        }),
        cancelPendingOrder(prisma, order.id),
      ]);

      const brewResult = results[0];

      const cancelResult = results[1];

      expect(cancelResult.status).toBe("fulfilled");

      const saved = await prisma.order.findUniqueOrThrow({
        where: { id: order.id },
        select: {
          status: true,
          cancelledAt: true,
          brewOrder: { select: { brewId: true } },
        },
      });

      if (brewResult.status === "fulfilled") {
        expect(
          cancelResult.status === "fulfilled" && cancelResult.value.count,
        ).toBe(0);

        expect(saved.status).toBe("PREPARING");

        expect(saved.cancelledAt).toBeNull();

        expect(saved.brewOrder?.brewId).toBe(brewResult.value);

        await prisma.brew.update({
          where: { id: brewResult.value },
          data: { completedAt: new Date() },
        });
      } else {
        expect(
          cancelResult.status === "fulfilled" && cancelResult.value.count,
        ).toBe(1);

        expect(saved.status).toBe("CANCELLED");

        expect(saved.cancelledAt).toBeInstanceOf(Date);

        expect(saved.brewOrder).toBeNull();
      }
    }
  });
});
