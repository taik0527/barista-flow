"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireBarista } from "@/lib/auth/require-barista";
import { saveBrewResult } from "@/usecase/brew/result/save-brew-result";

export type SaveBrewResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * 抽出結果の入力を検証し、メモとおすすめを保存する。
 */
export async function saveBrewResultAction(
  form: FormData,
): Promise<SaveBrewResult> {
  await requireBarista();

  const resultSchema = z.object({
    id: idSchema,
    note: z.string().trim().max(5000),
    recommend: z
      .union([z.literal("true"), z.null()])
      .transform((value) => value === "true"),
  });

  const brewResultParsed = resultSchema.safeParse({
    id: form.get("brewId"),
    note: form.get("note"),
    recommend: form.get("recommend"),
  });

  if (!brewResultParsed.success) {
    return { status: "error", message: "入力内容を確認してください。" };
  }

  try {
    await saveBrewResult(
      prisma,
      brewResultParsed.data.id,
      brewResultParsed.data.note,
      brewResultParsed.data.recommend,
    );
  } catch {
    return {
      status: "error",
      message: "保存できませんでした。もう一度お試しください。",
    };
  }

  revalidatePath("/barista/orders");

  revalidatePath("/barista/brews");

  revalidatePath("/barista/orders/history");

  revalidatePath(`/barista/brews/${brewResultParsed.data.id}`);

  return { status: "success" };
}
