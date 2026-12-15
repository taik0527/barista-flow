import { afterAll, describe, expect, it } from "vitest";

import { prisma } from "@test/integration/prisma";
import { servingsSchema } from "@/domain/brew/scale";
import { createBrew } from "@/usecase/brew/preparation/create-brew";
import { getAvailableGrinders } from "@/usecase/equipment/get-available-grinders";
import { getDefaultEquipment } from "@/usecase/equipment/get-default-equipment";
import { saveEquipment } from "@/usecase/equipment/save-equipment";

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

/**
 * テスト用の器具を登録する。
 */
function register(
  kind: "grinder" | "dripper",
  name: string,
  isDefault: boolean,
) {
  return saveEquipment(prisma, {
    mode: "create",
    kind,
    name,
    isActive: true,
    isDefault,
  });
}

/**
 * テスト用の器具を編集する。
 */
function update(
  kind: "grinder" | "dripper",
  id: bigint,
  name: string,
  isDefault: boolean,
  isActive: boolean,
  previousIsActive: boolean,
) {
  return saveEquipment(prisma, {
    mode: "update",
    kind,
    id,
    name,
    isDefault,
    isActive,
    previousIsActive,
  });
}

describe("器具と普段使いの設定", () => {
  it("登録時に普段使いを設定し、名前の変更も抽出画面に反映する", async () => {
    const grinder = await register("grinder", "ミルA", true);

    const dripper = await register("dripper", "ドリッパーA", true);

    const renamed = await update(
      "grinder",
      grinder.id,
      "ミルB",
      true,
      true,
      true,
    );

    expect(renamed.id).toBe(grinder.id);

    const grinders = await getAvailableGrinders(prisma);

    const settings = await getDefaultEquipment(prisma);

    expect(settings?.grinderId).toBe(grinder.id);

    expect(settings?.dripperId).toBe(dripper.id);

    expect(grinders).toContainEqual({
      id: grinder.id,
      name: "ミルB",
    });
  });

  it("普段使いを切り替え、別種類の設定は保持する", async () => {
    const first = await register("grinder", "ミルC", true);

    const second = await register("grinder", "ミルD", false);

    const dripper = await register("dripper", "ドリッパーC", true);

    await update("grinder", second.id, "ミルD", true, true, true);

    await update("grinder", first.id, "ミルC", false, true, true);

    const switched = await prisma.equipmentSettings.findUniqueOrThrow({
      where: { singleton: true },
      select: { grinderId: true, dripperId: true },
    });

    expect(switched).toEqual({ grinderId: second.id, dripperId: dripper.id });

    await update("grinder", second.id, "ミルD", false, true, true);

    const cleared = await prisma.equipmentSettings.findUniqueOrThrow({
      where: { singleton: true },
      select: { grinderId: true, dripperId: true },
    });

    expect(cleared).toEqual({ grinderId: null, dripperId: dripper.id });
  });

  it("名前と使用状態を同時に変更し、使用終了なら普段使いを解除する", async () => {
    const grinder = await register("grinder", "ミルE", true);

    const dripper = await register("dripper", "ドリッパーE", true);

    await update("grinder", grinder.id, "終了したミル", false, false, true);

    const stopped = await prisma.grinder.findUniqueOrThrow({
      where: { id: grinder.id },
      select: { name: true, isActive: true },
    });

    expect(stopped).toEqual({ name: "終了したミル", isActive: false });

    const grinders = await getAvailableGrinders(prisma);

    const initialSettings = await getDefaultEquipment(prisma);

    expect(initialSettings?.grinderId).toBeNull();

    expect(initialSettings?.dripperId).toBe(dripper.id);

    expect(grinders.some((item) => item.id === grinder.id)).toBe(false);

    await update("grinder", grinder.id, "再開したミル", false, true, false);

    const settings = await prisma.equipmentSettings.findUniqueOrThrow({
      where: { singleton: true },
      select: { grinderId: true, dripperId: true },
    });

    expect(settings).toEqual({ grinderId: null, dripperId: dripper.id });
  });

  it("使用終了と普段使いを同時に指定したり、古い状態で上書きしたりできない", async () => {
    const grinder = await register("grinder", "ミルF", true);

    await expect(
      update("grinder", grinder.id, "変更失敗", true, false, true),
    ).rejects.toThrow();

    await update("grinder", grinder.id, "終了したミル", false, false, true);

    await expect(
      update("grinder", grinder.id, "古い画面", true, true, true),
    ).rejects.toThrow();

    await expect(
      update(
        "grinder",
        BigInt("9223372036854775807"),
        "存在しない",
        false,
        true,
        true,
      ),
    ).rejects.toThrow();

    const saved = await prisma.grinder.findUniqueOrThrow({
      where: { id: grinder.id },
      select: { name: true, isActive: true },
    });

    expect(saved).toEqual({ name: "終了したミル", isActive: false });
  });

  it("別種類の器具を同時に普段使いにしても、両方の設定が残る", async () => {
    const grinder = await register("grinder", "同時ミル", false);

    const dripper = await register("dripper", "同時ドリッパー", false);

    await prisma.equipmentSettings.deleteMany();

    await Promise.all([
      update("grinder", grinder.id, "同時ミル", true, true, true),
      update("dripper", dripper.id, "同時ドリッパー", true, true, true),
    ]);

    const settings = await prisma.equipmentSettings.findUniqueOrThrow({
      where: { singleton: true },
      select: { grinderId: true, dripperId: true },
    });

    expect(settings).toEqual({ grinderId: grinder.id, dripperId: dripper.id });
  });

  it("使用終了と普段使いへの変更が同時でも、使用終了の器具が設定に残らない", async () => {
    for (let index = 0; index < 5; index += 1) {
      const grinder = await register("grinder", `競合ミル${index}`, false);

      const results = await Promise.allSettled([
        update("grinder", grinder.id, `競合ミル${index}`, true, true, true),
        update("grinder", grinder.id, `競合ミル${index}`, false, false, true),
      ]);

      expect(results[1].status).toBe("fulfilled");

      const saved = await prisma.grinder.findUniqueOrThrow({
        where: { id: grinder.id },
        select: { isActive: true },
      });

      const settings = await prisma.equipmentSettings.findUnique({
        where: { singleton: true },
        select: { grinderId: true },
      });

      expect(saved.isActive).toBe(false);

      expect(settings?.grinderId ?? null).not.toBe(grinder.id);
    }
  });

  it("器具の改名や使用終了後も抽出時の名前を保持する", async () => {
    const grinder = await register("grinder", "抽出時のミル", false);

    const dripper = await register("dripper", "抽出時のドリッパー", false);

    const bean = await prisma.bean.create({
      data: { name: "テスト豆", shopName: "テスト店", roastLevel: "MEDIUM" },
      select: { id: true },
    });

    const recipe = await prisma.recipe.create({
      data: {
        name: "レシピ",
        coffeeGrams: 14,
        defaultGrinderId: grinder.id,
        defaultGrindSetting: 5,
        defaultWaterTemperature: 92,
        pours: { create: [{ position: 1, startSeconds: 0, waterGrams: 224 }] },
      },
      select: { id: true },
    });

    const order = await prisma.order.create({
      data: { beanId: bean.id },
      select: { id: true },
    });

    const brewId = await createBrew(prisma, {
      orderIds: [order.id],
      recipeId: recipe.id,
      grinderId: grinder.id,
      dripperId: dripper.id,
      servings: servingsSchema.parse(1),
      grind: 5,
      temperature: 92,
    });

    await update("grinder", grinder.id, "改名後のミル", false, true, true);

    await update(
      "dripper",
      dripper.id,
      "抽出時のドリッパー",
      false,
      false,
      true,
    );

    const brew = await prisma.brew.findUniqueOrThrow({
      where: { id: brewId },
      select: { grinderName: true, dripperName: true },
    });

    expect(brew).toEqual({
      grinderName: "抽出時のミル",
      dripperName: "抽出時のドリッパー",
    });

    await prisma.brew.update({
      where: { id: brewId },
      data: { completedAt: new Date() },
    });

    const nextOrder = await prisma.order.create({
      data: { beanId: bean.id },
      select: { id: true },
    });

    await expect(
      createBrew(prisma, {
        orderIds: [nextOrder.id],
        recipeId: recipe.id,
        grinderId: grinder.id,
        dripperId: dripper.id,
        servings: servingsSchema.parse(1),
        grind: 5,
        temperature: 92,
      }),
    ).rejects.toThrow();

    const unchanged = await prisma.order.findUniqueOrThrow({
      where: { id: nextOrder.id },
      select: { status: true, brewOrder: { select: { brewId: true } } },
    });

    expect(unchanged).toEqual({ status: "PENDING", brewOrder: null });
  });
});
