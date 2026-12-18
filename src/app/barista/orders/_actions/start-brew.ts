"use server";

import { prisma } from "@/lib/prisma";

import { revalidatePath } from "next/cache";

import { requireBarista } from "@/lib/auth/require-barista";

import {
  createBrew,
  InvalidDrawdownTargetError,
} from "@/usecase/brew/preparation/create-brew";

import { startSchema } from "./start-brew-schema";

/**
 * 抽出開始処理が返す結果を定義する。
 */
type StartBrewResult =
  { status: "success"; brewId: string } | { status: "error"; message: string };

/**
 * 本人と入力を確認し、抽出開始処理を呼び出す。
 */
export async function startBrew(form: FormData): Promise<StartBrewResult> {
  await requireBarista();

  const orderIds = form.getAll("orders");

  const startBrewParsed = startSchema.safeParse({
    orderIds,
    recipeId: form.get("recipe"),
    grinderId: form.get("grinder"),
    dripperId: form.get("dripper"),
    servings: orderIds.length,
    grind: form.get("grind"),
    temperature: form.get("temperature"),
  });

  if (!startBrewParsed.success) {
    return { status: "error", message: "注文と抽出条件を確認してください。" };
  }

  try {
    const brewId = await createBrew(prisma, startBrewParsed.data);

    revalidatePath("/barista/orders");

    return { status: "success", brewId: brewId.toString() };
  } catch (error) {
    if (error instanceof InvalidDrawdownTargetError) {
      return { status: "error", message: error.message };
    }

    return {
      status: "error",
      message: "抽出を開始できませんでした。注文と条件を確認してください。",
    };
  }
}
