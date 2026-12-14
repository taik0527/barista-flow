import { z } from "zod";

/**
 * 小数第1位までの挽き目を定義する。
 */
export const grindSettingSchema = z
  .string()
  .trim()
  .min(1)
  .transform(Number)
  .pipe(z.number().min(0).max(9999999.9).multipleOf(0.1));

/**
 * 小数第1位までの湯温を定義する。
 */
export const waterTemperatureSchema = z
  .string()
  .trim()
  .min(1)
  .transform(Number)
  .pipe(z.number().gt(0).lte(100).multipleOf(0.1));
