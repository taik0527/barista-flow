import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import type { Metadata } from "next";

import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { RecipeFormPage } from "../_components/recipe-form-page";
import { getRecipeFormData } from "@/app/barista/(settings)/recipes/_data/recipe-form-data";

export const metadata: Metadata = { title: "レシピを編集" };

export const instant = false;

/**
 * 指定されたレシピの編集画面を表示する。
 */
export default async function EditRecipePage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const { id } = await searchParams;

  const recipeIdParsed = idSchema.safeParse(id);

  if (!recipeIdParsed.success) {
    notFound();
  }

  const data = await getRecipeFormData(prisma, recipeIdParsed.data);

  if (!data.recipe) {
    notFound();
  }

  return <RecipeFormPage data={data} />;
}
