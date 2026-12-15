import { z } from "zod";

/**
 * 抽出杯数の入力範囲を定義する。
 */
export const servingsSchema = z
  .number()
  .gt(0)
  .lte(100)
  .refine(
    (value) =>
      Math.abs(value * 100 - Math.round(value * 100)) < 1e-8 &&
      Math.round(value * 100) > 0,
  )
  .brand<"Servings">();

export type Servings = z.output<typeof servingsSchema>;

/**
 * 小数第1位の量を杯数に応じて換算し、小数第1位に丸める。
 */
export function scaleGrams(grams: number, servings: Servings) {
  return (
    Math.round((Math.round(grams * 10) * Math.round(servings * 100)) / 100) / 10
  );
}
