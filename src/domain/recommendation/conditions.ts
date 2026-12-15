export type RecommendedConditions = {
  grind: number;
  temperature: number;
};

export type RecommendedRecipe = RecommendedConditions & { recipeId: bigint };

type RecipeDefaults = {
  grinderId: bigint;
  grind: number;
  temperature: number;
};

/**
 * 手動選択を優先し、使用可能なおすすめレシピを初期選択する。
 */
export function resolveRecipeId(
  recommendation: RecommendedRecipe | null,
  manualRecipeId: bigint | null | undefined,
  fallbackRecipeId: bigint | null,
  availableRecipes: { id: bigint }[],
) {
  if (manualRecipeId !== undefined) {
    return manualRecipeId;
  }

  const recommendedRecipeAvailable =
    recommendation &&
    availableRecipes.some((item) => item.id === recommendation.recipeId);

  if (recommendation && recommendedRecipeAvailable) {
    return recommendation.recipeId;
  }

  return fallbackRecipeId;
}

/**
 * 選択中のレシピに一致するおすすめ条件だけを返す。
 */
export function getRecommendationForRecipe(
  recommendation: RecommendedRecipe | null,
  recipeId: bigint | null,
) {
  if (recommendation?.recipeId !== recipeId) {
    return null;
  }

  return recommendation;
}

/**
 * おすすめがなければレシピとグラインダーに応じた初期条件を返す。
 */
export function resolveBrewConditions(
  recommendation: RecommendedConditions | null,
  recipe: RecipeDefaults | undefined,
  grinderId: bigint | null,
): { grind: number | null; temperature: number | null } {
  if (recommendation) {
    return recommendation;
  }

  return {
    grind: recipe?.grinderId === grinderId ? recipe.grind : null,
    temperature: recipe?.temperature ?? null,
  };
}
