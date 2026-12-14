"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { requireBarista } from "@/lib/auth/require-barista";
import { startTimer } from "@/usecase/brew/progress/start-timer";

/**
 * 抽出タイマーの入力を検証して開始する。
 */
export async function startTimerAction(input: string) {
  await requireBarista();

  const id = idSchema.parse(input);

  return startTimer(prisma, id);
}
