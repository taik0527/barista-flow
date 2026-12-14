import "server-only";

import type { PrismaClient } from "@/generated/prisma/client";
import { getAvailableGrinders } from "@/usecase/equipment/get-available-grinders";
import { getDefaultGrinderId } from "@/usecase/equipment/get-default-grinder-id";
import { getRecipe } from "@/usecase/recipe/get-recipe";

/**
 * レシピの登録・編集画面に必要な情報を組み立てる。
 */
export async function getRecipeFormData(
  prisma: PrismaClient,
  id: bigint | null,
) {
  const [recipe, grinders, grinderId] = await Promise.all([
    id ? getRecipe(prisma, id) : null,
    getAvailableGrinders(prisma),
    id ? null : getDefaultGrinderId(prisma),
  ]);

  const defaultAvailable = grinders.some((grinder) => grinder.id === grinderId);

  return {
    recipe: recipe
      ? {
          ...recipe,
          id: recipe.id.toString(),
          defaultGrinderId: recipe.defaultGrinderId.toString(),
          pours: recipe.pours.map((pour) => ({
            ...pour,
            id: pour.id.toString(),
          })),
        }
      : null,
    grinders: grinders.map((grinder) => ({
      ...grinder,
      id: grinder.id.toString(),
    })),
    defaultGrinderId: defaultAvailable ? (grinderId?.toString() ?? "") : "",
  };
}
