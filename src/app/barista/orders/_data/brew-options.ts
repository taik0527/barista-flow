import "server-only";

import type { PrismaClient } from "@/generated/prisma/client";
import { getAvailableDrippers } from "@/usecase/equipment/get-available-drippers";
import { getAvailableGrinders } from "@/usecase/equipment/get-available-grinders";
import { getDefaultEquipment } from "@/usecase/equipment/get-default-equipment";
import { getAvailableRecipes } from "@/usecase/recipe/get-available-recipes";

/**
 * 注文画面で指定できる抽出条件を組み立てる。
 */
export async function getBrewOptions(prisma: PrismaClient) {
  const recipes = await getAvailableRecipes(prisma);

  const grinders = await getAvailableGrinders(prisma);

  const drippers = await getAvailableDrippers(prisma);

  const settings = await getDefaultEquipment(prisma);

  const defaultGrinderId = settings?.grinderId ?? null;

  const defaultDripperId = settings?.dripperId ?? null;

  const defaultGrinderAvailable = grinders.some(
    (item) => item.id === defaultGrinderId,
  );

  const defaultDripperAvailable = drippers.some(
    (item) => item.id === defaultDripperId,
  );

  return {
    recipes: recipes.map((recipe) => ({
      ...recipe,
      id: recipe.id.toString(),
      grinderId: recipe.grinderId.toString(),
    })),
    grinders: grinders.map((grinder) => ({
      ...grinder,
      id: grinder.id.toString(),
    })),
    drippers: drippers.map((dripper) => ({
      ...dripper,
      id: dripper.id.toString(),
    })),
    defaultGrinderId: defaultGrinderAvailable
      ? (defaultGrinderId?.toString() ?? "")
      : "",
    defaultDripperId: defaultDripperAvailable
      ? (defaultDripperId?.toString() ?? "")
      : "",
  };
}
