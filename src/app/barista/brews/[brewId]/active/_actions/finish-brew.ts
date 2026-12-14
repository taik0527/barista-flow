"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { revalidatePath } from "next/cache";

import { requireBarista } from "@/lib/auth/require-barista";

import { finishBrew } from "@/usecase/brew/progress/finish-brew";

/**
 * 抽出の識別子の形式を定義する。
 */
const brewIdSchema = idSchema;

/**
 * 本人と入力を確認し、抽出を完成させる。
 */
export async function finishBrewAction(input: string) {
  await requireBarista();

  const id = brewIdSchema.parse(input);

  const result = await finishBrew(prisma, id);

  revalidatePath("/barista/orders");

  return result;
}
