import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { servingsSchema } from "@/domain/brew/scale";
import { createBrew } from "@/usecase/brew/preparation/create-brew";
import { getActiveBrew } from "@/usecase/brew/progress/get-active-brew";
import { finishBrew } from "@/usecase/brew/progress/finish-brew";
import { finishPouring } from "@/usecase/brew/progress/finish-pouring";
import { startTimer } from "@/usecase/brew/progress/start-timer";

const databaseUrl = new URL(process.env.DATABASE_URL ?? "http://invalid");

const isTestDatabase = /^\/barista_flow_test_[a-f0-9]{24}$/.test(
  databaseUrl.pathname,
);

if (process.env.ORDER_DB_TEST !== "1" || !isTestDatabase) {
  throw new Error("分離されたテスト専用DBで実行してください。");
}

afterAll(async () => {
  await prisma.$disconnect();
});

it("存在しない抽出は完成できない", async () => {
  await expect(finishBrew(prisma, BigInt(-1))).rejects.toThrow(
    "抽出が見つかりません。",
  );
});

it("手動開始まで待機し、開始時刻を維持して完成する", async () => {
  const bean = await prisma.bean.create({
    data: {
      name: "タイマーテスト豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM",
    },
    select: { id: true },
  });

  const grinder = await prisma.grinder.create({
    data: { name: "タイマーテストミル" },
    select: { id: true },
  });

  const dripper = await prisma.dripper.create({
    data: { name: "タイマーテストドリッパー" },
    select: { id: true },
  });

  const recipe = await prisma.recipe.create({
    data: {
      name: "タイマーテストレシピ",
      coffeeGrams: 14,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5,
      defaultWaterTemperature: 92,
      lastPourTargetSeconds: 90,
      drawdownTargetSeconds: 120,
      pours: { create: [{ position: 1, startSeconds: 0, waterGrams: 224 }] },
    },
    select: { id: true },
  });

  const order = await prisma.order.create({
    data: { beanId: bean.id },
    select: { id: true },
  });

  const id = await createBrew(prisma, {
    orderIds: [order.id],
    recipeId: recipe.id,
    grinderId: grinder.id,
    dripperId: dripper.id,
    servings: servingsSchema.parse(1),
    grind: 5,
    temperature: 92,
  });

  expect((await getActiveBrew(prisma, id))?.startedAt).toBeNull();

  expect((await getActiveBrew(prisma, id))?.id).toBe(id);

  expect(await getActiveBrew(prisma, id)).toMatchObject({
    grind: 5,
    temperature: 92,
    coffee: 14,
    servings: 1,
    pours: [{ startSeconds: 0, grams: 224, note: null }],
  });

  await expect(finishPouring(prisma, id)).rejects.toThrow();

  await prisma.recipe.update({
    where: { id: recipe.id },
    data: { lastPourTargetSeconds: 150, drawdownTargetSeconds: 180 },
  });

  expect((await getActiveBrew(prisma, id))?.drawdownTargetSeconds).toBe(120);

  expect((await getActiveBrew(prisma, id))?.lastPourTargetSeconds).toBe(90);

  await expect(finishBrew(prisma, id)).rejects.toThrow(
    "抽出タイマーを開始してください。",
  );

  const [first, second] = await Promise.all([
    startTimer(prisma, id),
    startTimer(prisma, id),
  ]);

  expect(first.startedAt).toBeInstanceOf(Date);

  expect(first.startedAt).toEqual(second.startedAt);

  expect((await getActiveBrew(prisma, id))?.startedAt).toEqual(first.startedAt);

  await finishPouring(prisma, id);

  expect((await getActiveBrew(prisma, id))?.pouringCompleted).toBe(true);

  const completedAt = new Date(first.startedAt.getTime() + 125_000);

  const results = await Promise.allSettled([
    finishBrew(prisma, id, completedAt),
    finishBrew(prisma, id, completedAt),
  ]);

  const successful = results.filter((result) => result.status === "fulfilled");

  const failed = results.filter((result) => result.status === "rejected");

  expect(successful).toHaveLength(1);

  expect(failed).toHaveLength(1);

  expect(failed[0].reason).toHaveProperty(
    "message",
    "この抽出はすでに完成しています。",
  );

  const saved = await prisma.brew.findUniqueOrThrow({
    where: { id },
    select: { startedAt: true, completedAt: true, drawdownSeconds: true },
  });

  expect(saved.startedAt).toEqual(first.startedAt);

  expect(saved.completedAt).toEqual(successful[0].value.completedAt);

  expect(saved.drawdownSeconds).toBe(125);

  const savedOrder = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    select: { status: true },
  });

  expect(savedOrder.status).toBe("COMPLETED");

  await expect(startTimer(prisma, id)).rejects.toThrow();

  await expect(finishPouring(prisma, id)).rejects.toThrow();
});
