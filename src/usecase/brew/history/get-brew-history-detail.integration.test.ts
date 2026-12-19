import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getBrewHistoryDetail } from "./get-brew-history-detail";

it("抽出当時の名前と手順、現在の豆の情報や注文番号を取得する", async () => {
  const bean = await prisma.bean.create({
    data: {
      name: "現在の豆名",
      shopName: "店",
      roastLevel: "MEDIUM",
      farmName: "農園",
    },
    select: { id: true },
  });

  const grinder = await prisma.grinder.create({
    data: { name: "ミル" },
    select: { id: true },
  });

  const dripper = await prisma.dripper.create({
    data: { name: "ドリッパー" },
    select: { id: true },
  });

  const recipe = await prisma.recipe.create({
    data: {
      name: "レシピ",
      coffeeGrams: 14,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5,
      defaultWaterTemperature: 92,
      drawdownTargetSeconds: 120,
    },
    select: { id: true },
  });

  const brew = await prisma.brew.create({
    data: {
      beanId: bean.id,
      recipeId: recipe.id,
      grinderId: grinder.id,
      dripperId: dripper.id,
      beanName: "当時の豆名",
      roastDate: new Date("2024-12-27T00:00:00Z"),
      recipeName: "レシピ",
      grinderName: "ミル",
      dripperName: "ドリッパー",
      servings: 1,
      coffeeGrams: 14,
      totalWaterGrams: 224,
      grindSetting: 5,
      waterTemperature: 92,
      drawdownTargetSeconds: 120,
      note: "次のメモ",
      completedAt: new Date(),
      pours: {
        create: [
          { position: 1, startSeconds: 0, waterGrams: 224, note: "ゆっくり" },
        ],
      },
    },
    select: { id: true },
  });

  const order = await prisma.order.create({
    data: {
      beanId: bean.id,
      status: "COMPLETED",
      brewOrder: { create: { brewId: brew.id } },
    },
    select: { orderNumber: true },
  });

  const history = await getBrewHistoryDetail(prisma, brew.id);

  expect(history).toMatchObject({
    beanName: "当時の豆名",
    roastDate: new Date("2024-12-27T00:00:00Z"),
    servings: 1,
    coffeeGrams: 14,
    totalWaterGrams: 224,
    grindSetting: 5,
    waterTemperature: 92,
    note: "次のメモ",
    bean: { farmName: "農園" },
    pours: [
      { position: 1, startSeconds: 0, waterGrams: 224, note: "ゆっくり" },
    ],
    orders: [{ order: { orderNumber: order.orderNumber } }],
  });

  await prisma.brew.update({
    where: { id: brew.id },
    data: { completedAt: null },
    select: { id: true },
  });

  expect(await getBrewHistoryDetail(prisma, brew.id)).toBeNull();
});

afterAll(async () => {
  await prisma.$disconnect();
});
