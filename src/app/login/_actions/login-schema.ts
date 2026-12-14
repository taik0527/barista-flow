import { z } from "zod";

/**
 * ログインフォームの入力形式を定義する。
 */
export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});
