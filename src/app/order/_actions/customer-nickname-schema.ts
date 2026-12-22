import { z } from "zod";

/**
 * お客さんのニックネームを検証する。
 */
export const customerNicknameSchema = z.string().trim().min(1).max(30);
