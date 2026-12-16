"use server";

import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { recipeSchema } from "@/domain/recipe/recipe";
import { requireBarista } from "@/lib/auth/require-barista";
import { saveRecipe as saveRecipeUsecase } from "@/usecase/recipe/save-recipe";

/**
 * レシピの保存結果を定義する。
 */
export type SaveRecipeResult =
  { status: "success" } | { status: "error"; message: string };

/**
 * レシピの入力を検証して保存する。
 */
export async function saveRecipe(form: FormData): Promise<SaveRecipeResult> {
  await requireBarista();

  const recipeIdParsed = z
    .union([idSchema, z.literal("")])
    .safeParse(form.get("id"));

  const isEndedParsed = z
    .union([z.literal("true"), z.null()])
    .transform((value) => value === "true")
    .safeParse(form.get("isEnded"));

  const starts = form.getAll("pourStartSeconds");

  const amounts = form.getAll("pourWaterGrams");

  const notes = form.getAll("pourNote");

  if (starts.length !== amounts.length || starts.length !== notes.length) {
    return { status: "error", message: "注湯手順を確認してください。" };
  }

  const pours = starts.map((startSeconds, index) => ({
    startSeconds,
    waterGrams: amounts[index],
    note: notes[index],
  }));

  const recipeParsed = recipeSchema.safeParse({
    name: form.get("name"),
    coffeeGrams: form.get("coffeeGrams"),
    defaultGrinderId: form.get("defaultGrinderId"),
    defaultGrindSetting: form.get("defaultGrindSetting"),
    defaultWaterTemperature: form.get("defaultWaterTemperature"),
    drawdownTargetSeconds: form.get("drawdownTargetSeconds"),
    pours,
  });

  const timingIssue = recipeParsed.success
    ? undefined
    : recipeParsed.error.issues.find(
        (issue) =>
          issue.code === "custom" && issue.path[0] === "drawdownTargetSeconds",
      );

  if (
    !recipeIdParsed.success ||
    !recipeParsed.success ||
    !isEndedParsed.success
  ) {
    return {
      status: "error",
      message:
        timingIssue?.message ?? "入力内容と注湯時刻の順番を確認してください。",
    };
  }

  try {
    await saveRecipeUsecase(
      prisma,
      recipeIdParsed.data === "" ? null : recipeIdParsed.data,
      recipeParsed.data,
      !isEndedParsed.data,
    );
  } catch {
    return {
      status: "error",
      message:
        "保存できませんでした。使用できるグラインダーを確認してください。",
    };
  }

  revalidatePath("/barista/recipes");

  revalidatePath("/barista/orders");

  return { status: "success" };
}
