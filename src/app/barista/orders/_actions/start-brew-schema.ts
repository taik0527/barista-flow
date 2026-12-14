import { idSchema } from "@/schema/id";

import { z } from "zod";

import {
  grindSettingSchema,
  waterTemperatureSchema,
} from "@/domain/brew/conditions";
import { servingsSchema } from "@/domain/brew/scale";

/**
 * 抽出開始時の入力条件を定義する。
 */
export const startSchema = z.object({
  orderIds: z
    .array(idSchema)
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length),
  recipeId: idSchema,
  grinderId: idSchema,
  dripperId: idSchema,
  servings: servingsSchema,
  grind: grindSettingSchema,
  temperature: waterTemperatureSchema,
});
