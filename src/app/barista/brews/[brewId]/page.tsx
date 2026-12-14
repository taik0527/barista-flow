import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import type { Metadata } from "next";

import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { requireBarista } from "@/lib/auth/require-barista";
import { getBrewResult } from "@/usecase/brew/result/get-brew-result";
import { formatTime } from "@/domain/brew/timeline";
import { BrewResultForm } from "./_components/brew-result-form";

export const metadata: Metadata = { title: "抽出完了" };

export const instant = false;

/**
 * 完成した抽出の記録を表示する。
 */
export default async function BrewDetailPage({
  params,
}: {
  params: Promise<{ brewId: string }>;
}) {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const { brewId } = await params;
  const brewIdParsed = idSchema.safeParse(brewId);

  if (!brewIdParsed.success) {
    notFound();
  }

  const brew = await getBrewResult(prisma, brewIdParsed.data);

  if (!brew) {
    notFound();
  }

  return (
    <main className="grid min-h-[calc(100dvh-64px)] place-items-center p-6 max-[767px]:min-h-[calc(100dvh-56px)]">
      <section className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] shadow-[0_5px_25px_#6b4b2e09] w-full max-w-[620px] p-[25px] max-[520px]:p-[22px]">
        <h1 className="mt-3 mb-[7px] font-[family-name:var(--font-display)] text-[clamp(25px,2.4vw,35px)] leading-[1.5] tracking-[0.04em]">
          抽出完了
        </h1>
        <p>
          {brew.beanName} / {brew.recipeName}
        </p>
        <dl className="m-0 [&_div]:flex [&_div]:justify-between [&_div]:gap-3 [&_div]:border-b [&_div]:border-[#f0e9e0] [&_div]:py-[13px] [&_div:last-child]:border-0 [&_dt]:text-[12px] [&_dt]:text-[#a08b79] [&_dd]:m-0 [&_dd]:text-right [&_dd]:text-[12px] [&_dd]:font-bold">
          <div>
            <dt>落ち切り時間</dt>
            <dd>
              {brew.drawdownSeconds === null
                ? "—"
                : formatTime(brew.drawdownSeconds)}
            </dd>
          </div>
          <div>
            <dt>豆の量</dt>
            <dd>{brew.coffeeGrams.toString()} g</dd>
          </div>
          <div>
            <dt>注湯量</dt>
            <dd>{brew.totalWaterGrams.toString()} g</dd>
          </div>
          <div>
            <dt>挽き目</dt>
            <dd>{brew.grindSetting.toString()}</dd>
          </div>
          <div>
            <dt>湯温</dt>
            <dd>{brew.waterTemperature.toString()} ℃</dd>
          </div>
          <div>
            <dt>グラインダー</dt>
            <dd>{brew.grinderName}</dd>
          </div>
          <div>
            <dt>ドリッパー</dt>
            <dd>{brew.dripperName}</dd>
          </div>
        </dl>
        <BrewResultForm
          brewId={brewIdParsed.data.toString()}
          note={brew.note}
          hasRecommendation={brew.hasRecommendation}
          matchesRecommendation={brew.matchesRecommendation}
        />
      </section>
    </main>
  );
}
