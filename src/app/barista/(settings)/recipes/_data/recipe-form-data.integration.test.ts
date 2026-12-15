import { afterAll, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { getRecipeFormData } from "./recipe-form-data";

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

it("登録画面は普段使いを初期選択し、編集画面は注湯手順を復元する", async () => {
  const grinder = await prisma.grinder.create({
    data: { name: "編集テストミル" },
    select: { id: true },
  });

  await prisma.equipmentSettings.upsert({
    where: { singleton: true },
    create: { grinderId: grinder.id },
    update: { grinderId: grinder.id },
    select: { id: true },
  });

  const newForm = await getRecipeFormData(prisma, null);

  expect(newForm.recipe).toBeNull();

  expect(newForm.defaultGrinderId).toBe(grinder.id.toString());

  const recipe = await prisma.recipe.create({
    data: {
      name: "編集テストレシピ",
      isActive: false,
      coffeeGrams: 14.5,
      defaultGrinderId: grinder.id,
      defaultGrindSetting: 5.5,
      defaultWaterTemperature: 92,
      lastPourTargetSeconds: 90,
      drawdownTargetSeconds: 120,
      pours: {
        create: [
          { position: 1, startSeconds: 5, waterGrams: 50.1, note: "蒸らす" },
        ],
      },
    },
    select: { id: true },
  });

  const editForm = await getRecipeFormData(prisma, recipe.id);

  expect(editForm.recipe).toMatchObject({
    id: recipe.id.toString(),
    name: "編集テストレシピ",
    isActive: false,
    coffeeGrams: "14.5",
    defaultGrinderId: grinder.id.toString(),
    defaultGrindSetting: "5.5",
    defaultWaterTemperature: "92",
    lastPourTargetSeconds: 90,
    drawdownTargetSeconds: 120,
    pours: [{ startSeconds: 5, waterGrams: "50.1", note: "蒸らす" }],
  });
});
