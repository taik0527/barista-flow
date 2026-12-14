export type RecipeGrinder = { id: bigint; isActive: boolean };

/**
 * レシピの初期グラインダーとして選択できるかを判定する。
 */
export function canUseRecipeGrinder(
  grinder: RecipeGrinder | null,
  currentGrinderId: bigint | null,
) {
  if (!grinder) {
    return false;
  }

  return grinder.isActive || grinder.id === currentGrinderId;
}
