"use server";

import { z } from "zod";

import { revalidatePath } from "next/cache";

import { requireBarista } from "@/lib/auth/require-barista";
import { prisma } from "@/lib/prisma";
import { idSchema } from "@/schema/id";
import { cancelBrewSession } from "@/usecase/brew-session/cancel-brew-session";

/**
 * 確認時に表示した注文数を検証する。
 */
const pendingCountSchema = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().nonnegative().max(100000));

export type CancelSessionResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 抽出予定と受付済みの注文を中止する。
 */
export async function cancelSession(
  form: FormData,
): Promise<CancelSessionResult> {
  await requireBarista();

  const idParsed = idSchema.safeParse(form.get("id"));

  const countParsed = pendingCountSchema.safeParse(form.get("pendingCount"));

  if (!idParsed.success || !countParsed.success) {
    return { status: "error", message: "予定を確認してください。" };
  }

  try {
    await cancelBrewSession(
      prisma,
      idParsed.data,
      new Date(),
      countParsed.data,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "注文数が変わりました。確認し直してください。") {
      revalidatePath("/barista/sessions");

      return { status: "error", message };
    }

    return { status: "error", message: "予定を中止できませんでした。" };
  }

  revalidatePath("/barista/sessions");

  return { status: "success" };
}
