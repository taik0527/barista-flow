import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import Link from "next/link";
import { primaryLinkClassName } from "@/app/_components/button-styles";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import { secondaryButtonClassName } from "@/app/_components/button-styles";
import { formatTime } from "@/domain/brew/timeline";
import { requireBarista } from "@/lib/auth/require-barista";
import { getRecipes } from "@/usecase/recipe/get-recipes";

export const metadata: Metadata = { title: "レシピ" };

export const instant = false;

/**
 * レシピ一覧と登録・編集画面を表示する。
 */
export default async function RecipesPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const recipes = await getRecipes(prisma);

  return (
    <main className="px-6 pt-8 pb-[60px] max-[520px]:px-4 max-[520px]:pt-[22px] max-[520px]:pb-9">
      <div className="mx-auto grid w-full max-w-[760px] gap-5">
        <div className="flex items-center justify-between gap-3 [&_h1]:m-0">
          <h1 className="mt-3 mb-[7px] font-[family-name:var(--font-display)] text-[clamp(25px,2.4vw,35px)] leading-[1.5] tracking-[0.04em]">
            レシピの管理
          </h1>
          <Link className={primaryLinkClassName} href="/barista/recipes/new">
            レシピを登録
          </Link>
        </div>
        <section aria-label="レシピ">
          {recipes.length === 0 && <p>レシピはまだ登録されていません。</p>}
          <div className="grid gap-3">
            {recipes.map((recipe) => (
              <article
                className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] p-[22px] shadow-[0_5px_25px_#6b4b2e09] max-[520px]:p-[18px]"
                key={recipe.id}
              >
                <div className="flex items-center justify-between gap-3 [&_h2]:m-0 [&_h2]:text-[17px] [&_span]:text-[12px] [&_span]:text-[#806b5a]">
                  <h2>{recipe.name}</h2>
                  <span>{recipe.isActive ? "使用中" : "使用終了"}</span>
                </div>
                <p className="mt-2 text-[12px] text-[#806b5a]">
                  豆 {recipe.coffeeGrams.toString()} g ・ 湯量{" "}
                  {recipe.pours.reduce(
                    (total, pour) =>
                      total + Math.round(pour.waterGrams.toNumber() * 10),
                    0,
                  ) / 10}{" "}
                  g
                </p>
                <p className="mt-2 text-[12px] text-[#806b5a]">
                  初期条件：{recipe.defaultGrinder.name}{" "}
                  {recipe.defaultGrindSetting.toString()} ・{" "}
                  {recipe.defaultWaterTemperature.toString()} ℃
                </p>
                {recipe.lastPourTargetSeconds !== null && (
                  <p className="mt-2 text-[12px] text-[#806b5a]">
                    最後の注湯：{formatTime(recipe.lastPourTargetSeconds)}
                  </p>
                )}
                {recipe.drawdownTargetSeconds !== null && (
                  <p className="mt-2 text-[12px] text-[#806b5a]">
                    落ち切り：{formatTime(recipe.drawdownTargetSeconds)}
                  </p>
                )}
                <ol className="my-4 grid list-decimal gap-2 pl-6 [&_p]:mt-1 [&_p]:whitespace-pre-wrap [&_p]:text-[#806b5a]">
                  {recipe.pours.map((pour) => (
                    <li key={pour.id}>
                      {formatTime(pour.startSeconds)} /{" "}
                      {pour.waterGrams.toString()} g
                      {pour.note && <p>{pour.note}</p>}
                    </li>
                  ))}
                </ol>
                <div className="flex justify-end">
                  <Link
                    className={secondaryButtonClassName}
                    aria-label={`${recipe.name}を編集`}
                    href={{
                      pathname: "/barista/recipes/edit",
                      query: { id: recipe.id },
                    }}
                  >
                    編集
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
