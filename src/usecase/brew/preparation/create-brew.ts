import type { PrismaClient } from "@/generated/prisma/client";

import { calculateBrewAmounts } from "@/domain/brew/amounts";
import { validateBrewOrders } from "@/domain/brew/orders";
import type { Servings } from "@/domain/brew/scale";

/**
 * レシピの落ち切り目安を編集する必要があることを表す。
 */
export class InvalidDrawdownTargetError extends Error {
  constructor() {
    super(
      "レシピの落ち切りの目安を、最後の注湯開始時刻より後に設定してください。",
    );
  }
}

export type CreateBrewInput = {
  orderIds: bigint[];
  recipeId: bigint;
  grinderId: bigint;
  dripperId: bigint;
  servings: Servings;
  grind: number;
  temperature: number;
};

/**
 * 注文と条件を確認し、抽出記録と注文の確保をまとめて保存する。
 */
export async function createBrew(prisma: PrismaClient, input: CreateBrewInput) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(7823412)`;

    const activeBrew = await tx.brew.findFirst({
      where: { completedAt: null },
      select: { id: true },
    });

    if (activeBrew) {
      throw new Error("抽出中の注文があります。");
    }

    const orders = await tx.order.findMany({
      where: { id: { in: input.orderIds } },
      select: {
        id: true,
        beanId: true,
        brewSessionId: true,
        type: true,
        temperature: true,
        status: true,
        bean: { select: { name: true, roastDate: true } },
      },
    });

    const bean = validateBrewOrders(input.orderIds, orders);

    const lockedRecipes = await tx.$queryRaw<{ id: bigint }[]>`
      SELECT id FROM recipes WHERE id = ${input.recipeId}::bigint AND is_active = true FOR UPDATE
    `;

    if (lockedRecipes.length !== 1) {
      throw new Error("レシピまたは器具を確認してください。");
    }

    const recipe = await tx.recipe.findUnique({
      where: { id: input.recipeId },
      select: {
        id: true,
        name: true,
        coffeeGrams: true,
        drawdownTargetSeconds: true,
        pours: {
          orderBy: { position: "asc" },
          select: {
            position: true,
            startSeconds: true,
            waterGrams: true,
            note: true,
          },
        },
      },
    });

    if (!recipe || recipe.pours.length === 0) {
      throw new Error("レシピまたは器具を確認してください。");
    }

    const lastPour = recipe.pours[recipe.pours.length - 1];

    if (recipe.drawdownTargetSeconds <= lastPour.startSeconds) {
      throw new InvalidDrawdownTargetError();
    }

    const grinders = await tx.$queryRaw<{ id: bigint; name: string }[]>`
      SELECT id, name FROM grinders WHERE id = ${input.grinderId}::bigint AND is_active = true FOR UPDATE
    `;

    const grinder = grinders[0];

    if (!grinder) {
      throw new Error("レシピまたは器具を確認してください。");
    }

    const drippers = await tx.$queryRaw<{ id: bigint; name: string }[]>`
      SELECT id, name FROM drippers WHERE id = ${input.dripperId}::bigint AND is_active = true FOR UPDATE
    `;

    const dripper = drippers[0];

    if (!dripper) {
      throw new Error("レシピまたは器具を確認してください。");
    }

    const pours = recipe.pours.map((pour) => ({
      ...pour,
      waterGrams: pour.waterGrams.toNumber(),
    }));

    const amounts = calculateBrewAmounts(
      recipe.coffeeGrams.toNumber(),
      pours,
      input.servings,
    );

    const { pours: scaledPours, ...quantity } = amounts;

    const brew = await tx.brew.create({
      select: { id: true },
      data: {
        ...bean,
        roastDate: orders[0].bean.roastDate,
        ...quantity,
        recipeId: recipe.id,
        recipeName: recipe.name,
        grinderId: grinder.id,
        grinderName: grinder.name,
        dripperId: dripper.id,
        dripperName: dripper.name,
        servings: input.servings,
        grindSetting: input.grind,
        waterTemperature: input.temperature,
        drawdownTargetSeconds: recipe.drawdownTargetSeconds,
        pours: { create: scaledPours },
        orders: { create: input.orderIds.map((orderId) => ({ orderId })) },
      },
    });

    const changed = await tx.order.updateMany({
      where: { id: { in: input.orderIds }, status: "PENDING" },
      data: { status: "PREPARING" },
    });

    if (changed.count !== orders.length) {
      throw new Error("注文の状態が変更されました。");
    }

    return brew.id;
  });
}
