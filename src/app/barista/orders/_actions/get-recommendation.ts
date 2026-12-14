"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { z } from "zod";

import { requireBarista } from "@/lib/auth/require-barista";
import { getRecommendation } from "@/usecase/recommendation/get-recommendation";

/**
 * おすすめ条件の検索に必要な識別子を定義する。
 */
const recommendationLookupSchema = z.object({
  beanId: idSchema,
  grinderId: idSchema,
  dripperId: idSchema,
});

/**
 * 認可と入力を確認しておすすめ条件を取得する。
 */
export async function getRecommendationAction(input: unknown) {
  await requireBarista();

  const conditions = recommendationLookupSchema.parse(input);

  const recommendation = await getRecommendation(prisma, conditions);

  return recommendation
    ? { ...recommendation, recipeId: recommendation.recipeId.toString() }
    : null;
}
