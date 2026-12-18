import { idSchema } from "@/schema/id";

import { z } from "zod";

import {
  grindSettingSchema,
  waterTemperatureSchema,
} from "@/domain/brew/conditions";

/**
 * 小数第1位までの正の量を定義する。
 */
const positiveAmountSchema = z
  .string()
  .trim()
  .min(1)
  .transform(Number)
  .pipe(z.number().gt(0).max(9999999.9).multipleOf(0.1));

/**
 * 注湯開始からの秒数を定義する。
 */
const secondsSchema = z
  .string()
  .trim()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(0).max(2147483647));

/**
 * レシピの登録・編集時に必要な入力を定義する。
 */
export const recipeSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    coffeeGrams: positiveAmountSchema,
    defaultGrinderId: idSchema,
    defaultGrindSetting: grindSettingSchema,
    defaultWaterTemperature: waterTemperatureSchema,
    drawdownTargetSeconds: secondsSchema,
    pours: z
      .array(
        z.object({
          startSeconds: secondsSchema,
          waterGrams: positiveAmountSchema,
          note: z
            .string()
            .max(50)
            .refine((value) => !/[\r\n]/.test(value))
            .trim()
            .transform((value) => value || null),
        }),
      )
      .min(1)
      .refine(
        (pours) =>
          pours.every(
            (pour, index) =>
              index === 0 || pour.startSeconds > pours[index - 1].startSeconds,
          ),
        "注湯の開始時刻は順番に増やしてください。",
      )
      .refine(
        (pours) =>
          pours.reduce(
            (total, pour) => total + Math.round(pour.waterGrams * 10),
            0,
          ) <= 99999999,
        "注湯量の合計が保存できる範囲を超えています。",
      ),
  })
  .refine(
    (recipe) => {
      const lastPour = recipe.pours[recipe.pours.length - 1];

      return !lastPour || recipe.drawdownTargetSeconds > lastPour.startSeconds;
    },
    {
      message: "落ち切りの目安は最後の注湯開始時刻より後にしてください。",
      path: ["drawdownTargetSeconds"],
    },
  );
