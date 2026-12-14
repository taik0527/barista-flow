"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { requireBarista } from "@/lib/auth/require-barista";
import { finishPouring } from "@/usecase/brew/progress/finish-pouring";

/**
 * 抽出の入力を検証し、落ち切り待ちへ進める。
 */
export async function finishPouringAction(input: string) {
  await requireBarista();

  const id = idSchema.parse(input);

  await finishPouring(prisma, id);
}
