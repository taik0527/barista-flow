import type { z } from "zod";

import { recipeSchema } from "@/domain/recipe/recipe";
import { canUseRecipeGrinder } from "@/domain/recipe/grinder";
import type { PrismaClient } from "@/generated/prisma/client";

/**
 * レシピと注湯手順をまとめて登録・更新する。
 */
export async function saveRecipe(
  prisma: PrismaClient,
  id: bigint | null,
  input: z.output<typeof recipeSchema>,
  isActive: boolean,
) {
  return prisma.$transaction(async (tx) => {
    let currentGrinderId: bigint | null = null;

    if (id !== null) {
      const recipes = await tx.$queryRaw<{ defaultGrinderId: bigint }[]>`
        SELECT default_grinder_id AS "defaultGrinderId" FROM recipes WHERE id = ${id}::bigint FOR UPDATE
      `;

      if (recipes.length !== 1) {
        throw new Error("レシピが見つかりません。");
      }

      currentGrinderId = recipes[0].defaultGrinderId;
    }

    const grinders = await tx.$queryRaw<{ id: bigint; isActive: boolean }[]>`
      SELECT id, is_active AS "isActive" FROM grinders WHERE id = ${input.defaultGrinderId}::bigint FOR UPDATE
    `;

    const grinder = grinders[0] ?? null;

    const canUse = canUseRecipeGrinder(grinder, currentGrinderId);

    if (!canUse) {
      throw new Error("使用できるグラインダーを選んでください。");
    }

    const { pours, ...fields } = input;

    const steps = pours.map((pour, index) => ({
      ...pour,
      position: index + 1,
    }));

    if (id !== null) {
      return tx.recipe.update({
        where: { id },
        data: { ...fields, isActive, pours: { deleteMany: {}, create: steps } },
        select: { id: true },
      });
    }

    return tx.recipe.create({
      data: { ...fields, isActive, pours: { create: steps } },
      select: { id: true },
    });
  });
}
