import { z } from "zod";

import {
  originOptions,
  processingMethodOptions,
  roastLevels,
  varietyOptions,
} from "./choices";

/**
 * 豆の登録・編集時に必要な入力を定義する。
 */
export const beanSchema = z.object({
  name: z.string().trim().min(1).max(120),
  shopName: z.string().trim().min(1).max(120),
  roastLevel: z.enum(roastLevels.map((option) => option.value)),
  roastDate: z
    .union([z.iso.date(), z.literal("")])
    .transform((value) =>
      value === "" ? null : new Date(`${value}T00:00:00Z`),
    ),
  description: z.string().trim().max(2000),
  originCode: z
    .union([z.enum(originOptions.map((option) => option.value)), z.literal("")])
    .transform((value) => value || null),
  varietyCodes: z
    .array(z.enum(varietyOptions.map((option) => option.value)))
    .refine((codes) => new Set(codes).size === codes.length),
  farmName: z
    .string()
    .trim()
    .max(120)
    .transform((value) => value || null),
  processingMethodCode: z
    .union([
      z.enum(processingMethodOptions.map((option) => option.value)),
      z.literal(""),
    ])
    .transform((value) => value || null),
});
