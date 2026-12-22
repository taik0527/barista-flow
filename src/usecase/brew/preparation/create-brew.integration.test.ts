import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { servingsSchema } from "@/domain/brew/scale";
import { getCurrentBrew } from "@/usecase/brew/progress/get-current-brew";

import {
  createBrew,
  type CreateBrewInput,
} from "@/usecase/brew/preparation/create-brew";

let beanId: bigint;

let recipeId: bigint;

let grinderId: bigint;

let dripperId: bigint;

let orderId: bigint;

let input: CreateBrewInput;

beforeEach(async () => {
  const bean = await prisma.bean.create({
    data: {
      name: "抽出検証用の豆",
      shopName: "テスト店",
      roastLevel: "MEDIUM",
    },
    select: { id: true },
  });

  beanId = bean.id;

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

  const order = await prisma.order.create({
    data: { beanId },
    select: { id: true },
  });

  orderId = order.id;

  input = {
    orderIds: [orderId],
    recipeId,
    grinderId,
    dripperId,
    servings: servingsSchema.parse(1),
    grind: 5,
    temperature: 92,
  };
});

afterEach(async () => {
  await prisma.brewPour.deleteMany({ where: { brew: { beanId } } });

  await prisma.brewOrder.deleteMany({ where: { brew: { beanId } } });

  await prisma.brew.deleteMany({ where: { beanId } });

  await prisma.order.deleteMany({ where: { beanId } });

  await prisma.recipe.delete({ where: { id: recipeId }, select: { id: true } });

  await prisma.grinder.delete({
    where: { id: grinderId },
    select: { id: true },
  });

  await prisma.dripper.delete({
    where: { id: dripperId },
    select: { id: true },
  });

  await prisma.bean.delete({ where: { id: beanId }, select: { id: true } });
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("抽出の開始", () => {
  it.each([
    { roastDate: new Date("2024-02-29T00:00:00Z"), label: "焙煎日あり" },
    { roastDate: null, label: "焙煎日なし" },
  ])(
    "$labelの豆を抽出すると、その時点の焙煎日を履歴に残す",
    async ({ roastDate }) => {
      await prisma.bean.update({
        where: { id: beanId },
        data: { roastDate },
        select: { id: true },
      });

      const brewId = await createBrew(prisma, input);

      await prisma.bean.update({
        where: { id: beanId },
        data: { roastDate: new Date("2024-03-15T00:00:00Z") },
        select: { id: true },
      });

      const brew = await prisma.brew.findUniqueOrThrow({
        where: { id: brewId },
        select: { roastDate: true },
      });

      expect(brew.roastDate).toEqual(roastDate);
    },
  );

  it("落ち切り目安が不正なら注文を確保せずに編集を促す", async () => {
    await prisma.recipe.update({
      where: { id: recipeId },
      data: { drawdownTargetSeconds: 0 },
    });

    await expect(createBrew(prisma, input)).rejects.toThrow(
      "レシピの落ち切りの目安を、最後の注湯開始時刻より後に設定してください。",
    );

    const order = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      select: { status: true, brewOrder: { select: { brewId: true } } },
    });

    expect(order).toEqual({ status: "PENDING", brewOrder: null });

    expect(await prisma.brew.count({ where: { beanId } })).toBe(0);
  });

  it("異なる注文から同時に開始しても抽出を1件だけ作成する", async () => {
    expect(await getCurrentBrew(prisma)).toBeNull();

    const second = await prisma.order.create({
      data: { beanId },
      select: { id: true },
    });

    const results = await Promise.allSettled([
      createBrew(prisma, input),
      createBrew(prisma, { ...input, orderIds: [second.id] }),
    ]);

    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1);

    const failures = results.filter((result) => result.status === "rejected");

    expect(failures).toHaveLength(1);

    expect(failures[0].reason).toHaveProperty(
      "message",
      "抽出中の注文があります。",
    );

    const brews = await prisma.brew.findMany({
      where: { beanId },
      select: { id: true, orders: { select: { orderId: true } } },
    });

    expect(brews).toHaveLength(1);

    expect(brews[0].orders).toHaveLength(1);

    const orders = await prisma.order.findMany({
      where: { id: { in: [orderId, second.id] } },
      select: { status: true },
    });

    expect(orders.map((order) => order.status).sort()).toEqual([
      "PENDING",
      "PREPARING",
    ]);
  });

  it("抽出中の記録があると、次の注文を確保しない", async () => {
    const first = await createBrew(prisma, input);

    expect(await getCurrentBrew(prisma)).toEqual({ id: first });

    const next = await prisma.order.create({
      data: { beanId },
      select: { id: true },
    });

    await expect(
      createBrew(prisma, { ...input, orderIds: [next.id] }),
    ).rejects.toThrow("抽出中の注文があります。");

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: next.id },
      select: { status: true, brewOrder: { select: { brewId: true } } },
    });

    expect(saved).toEqual({ status: "PENDING", brewOrder: null });

    const brewCount = await prisma.brew.count({ where: { beanId } });

    expect(brewCount).toBe(1);

    expect(first).toBeTypeOf("bigint");
  });

  it("受付済みでない注文や重複した注文は受け付けない", async () => {
    await expect(
      createBrew(prisma, { ...input, orderIds: [orderId, orderId] }),
    ).rejects.toThrow("同じ回・同じ豆の受付済み注文を選択してください。");

    await prisma.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
      select: { id: true },
    });

    await expect(createBrew(prisma, input)).rejects.toThrow(
      "同じ回・同じ豆の受付済み注文を選択してください。",
    );

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      select: { status: true, brewOrder: { select: { brewId: true } } },
    });

    expect(saved).toEqual({ status: "CANCELLED", brewOrder: null });
  });

  it("使用終了したレシピや器具、手順のないレシピは受け付けない", async () => {
    await prisma.recipe.update({
      where: { id: recipeId },
      data: { isActive: false },
      select: { id: true },
    });

    await expect(createBrew(prisma, input)).rejects.toThrow(
      "レシピまたは器具を確認してください。",
    );

    await prisma.recipe.update({
      where: { id: recipeId },
      data: { isActive: true },
      select: { id: true },
    });

    await prisma.grinder.update({
      where: { id: grinderId },
      data: { isActive: false },
      select: { id: true },
    });

    await expect(createBrew(prisma, input)).rejects.toThrow(
      "レシピまたは器具を確認してください。",
    );

    await prisma.grinder.update({
      where: { id: grinderId },
      data: { isActive: true },
      select: { id: true },
    });

    await prisma.dripper.update({
      where: { id: dripperId },
      data: { isActive: false },
      select: { id: true },
    });

    await expect(createBrew(prisma, input)).rejects.toThrow(
      "レシピまたは器具を確認してください。",
    );

    await prisma.dripper.update({
      where: { id: dripperId },
      data: { isActive: true },
      select: { id: true },
    });

    await prisma.recipePour.deleteMany({ where: { recipeId } });

    await expect(createBrew(prisma, input)).rejects.toThrow(
      "レシピまたは器具を確認してください。",
    );

    const saved = await prisma.order.findUniqueOrThrow({
      where: { id: orderId },
      select: { status: true, brewOrder: { select: { brewId: true } } },
    });

    expect(saved).toEqual({ status: "PENDING", brewOrder: null });

    expect(await prisma.brew.count({ where: { beanId } })).toBe(0);
  });
});
