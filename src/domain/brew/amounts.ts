import { sumGrams } from "./grams";
import { scaleGrams, type Servings } from "./scale";

export type RecipePourAmount = {
  position: number;
  startSeconds: number;
  waterGrams: number;
  note: string | null;
};

/**
 * 杯数に応じて豆量と各投の湯量を換算し、丸めた湯量の合計を求める。
 */
export function calculateBrewAmounts<T extends { waterGrams: number }>(
  coffeeGrams: number,
  pours: T[],
  servings: Servings,
) {
  const scaledPours = pours.map((pour) => ({
    ...pour,
    waterGrams: scaleGrams(pour.waterGrams, servings),
  }));

  const totalWaterGrams = sumGrams(scaledPours, (pour) => pour.waterGrams);

  return {
    coffeeGrams: scaleGrams(coffeeGrams, servings),
    totalWaterGrams,
    pours: scaledPours,
  };
}
