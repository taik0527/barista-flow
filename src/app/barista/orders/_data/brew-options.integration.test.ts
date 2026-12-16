import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";

import { getBrewOptions } from "./brew-options";

it("抽出条件の選択肢と使用できる普段使いの器具を組み立てる", async () => {
  const previous = await prisma.equipmentSettings.findUnique({
    where: { singleton: true },
    select: { grinderId: true, dripperId: true },
  });

  const grinder = await prisma.grinder.create({
    data: { id: BigInt("9007199254740993"), name: "選択肢テスト用ミル" },
    select: { id: true },
  });

  const dripper = await prisma.dripper.create({
    data: { id: BigInt("9007199254740994"), name: "選択肢テスト用ドリッパー" },
    select: { id: true },
  });

  const recipe = await prisma.recipe.create({
    data: {
      id: BigInt("9007199254740995"),
      name: "選択肢テスト用レシピ",
      coffeeGrams: 14.5,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5.5,
      defaultWaterTemperature: 92,
      drawdownTargetSeconds: 120,
      pours: {
        create: [
          { position: 2, startSeconds: 30, waterGrams: 150 },
          { position: 1, startSeconds: 0, waterGrams: 50.1 },
        ],
      },
    },
    select: { id: true },
  });

  try {
    await prisma.equipmentSettings.upsert({
      where: { singleton: true },
      create: { grinderId: grinder.id, dripperId: dripper.id },
      update: { grinderId: grinder.id, dripperId: dripper.id },
      select: { id: true },
    });

    const options = await getBrewOptions(prisma);

    expect(options.defaultGrinderId).toBe(grinder.id.toString());

    expect(options.defaultDripperId).toBe(dripper.id.toString());

    expect(options.grinders).toContainEqual({
      id: grinder.id.toString(),
      name: "選択肢テスト用ミル",
    });

    expect(options.drippers).toContainEqual({
      id: dripper.id.toString(),
      name: "選択肢テスト用ドリッパー",
    });

    expect(options.recipes).toContainEqual({
      id: recipe.id.toString(),
      name: "選択肢テスト用レシピ",
      grinderId: grinder.id.toString(),
      grind: 5.5,
      temperature: 92,
      coffeeGrams: 14.5,
      pours: [
        { position: 1, waterGrams: 50.1 },
        { position: 2, waterGrams: 150 },
      ],
    });

    await prisma.grinder.update({
      where: { id: grinder.id },
      data: { isActive: false },
      select: { id: true },
    });

    await prisma.dripper.update({
      where: { id: dripper.id },
      data: { isActive: false },
      select: { id: true },
    });

    await prisma.recipe.update({
      where: { id: recipe.id },
      data: { isActive: false },
      select: { id: true },
    });

    const unavailable = await getBrewOptions(prisma);

    expect(unavailable.defaultGrinderId).toBe("");

    expect(unavailable.defaultDripperId).toBe("");

    expect(
      unavailable.grinders.some((item) => item.id === grinder.id.toString()),
    ).toBe(false);

    expect(
      unavailable.drippers.some((item) => item.id === dripper.id.toString()),
    ).toBe(false);

    expect(
      unavailable.recipes.some((item) => item.id === recipe.id.toString()),
    ).toBe(false);
  } finally {
    if (previous) {
      await prisma.equipmentSettings.update({
        where: { singleton: true },
        data: previous,
        select: { id: true },
      });
    } else {
      await prisma.equipmentSettings.delete({
        where: { singleton: true },
        select: { id: true },
      });
    }

    await prisma.recipe.delete({
      where: { id: recipe.id },
      select: { id: true },
    });

    await prisma.grinder.delete({
      where: { id: grinder.id },
      select: { id: true },
    });

    await prisma.dripper.delete({
      where: { id: dripper.id },
      select: { id: true },
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});
