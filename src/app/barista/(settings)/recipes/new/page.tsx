import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import { io } from "next/cache";
import { redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { RecipeFormPage } from "../_components/recipe-form-page";
import { getRecipeFormData } from "@/app/barista/(settings)/recipes/_data/recipe-form-data";

export const metadata: Metadata = { title: "レシピを登録" };

export const instant = false;

/**
 * レシピの登録画面を表示する。
 */
export default async function NewRecipePage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const data = await getRecipeFormData(prisma, null);

  return <RecipeFormPage data={data} />;
}
