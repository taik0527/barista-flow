import { z } from "zod";

/**
 * 抽出予定の時刻を検証する。
 */
export const sessionTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
