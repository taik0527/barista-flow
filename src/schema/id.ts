import { z } from "zod";

/**
 * 正のPostgreSQL bigint IDを文字列から検証して変換する。
 */
export const idSchema = z
  .string()
  .regex(/^[1-9]\d{0,18}$/)
  .transform((value) => BigInt(value))
  .pipe(z.bigint().max(BigInt("9223372036854775807")));
