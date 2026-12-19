import { prisma } from "@/lib/prisma";
import { formatRoastDate } from "@/app/barista/_components/format-roast-date";
import { calculateRoastDays } from "@/domain/bean/roast-date";

import { idSchema } from "@/schema/id";

import type { Metadata } from "next";

import { io } from "next/cache";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { BeanImage } from "@/app/barista/_components/bean-image";
import {
  originOptions,
  processingMethodOptions,
  roastLevels,
  varietyOptions,
} from "@/domain/bean/choices";
import { formatTime } from "@/domain/brew/timeline";
import { requireBarista } from "@/lib/auth/require-barista";
import { getBrewHistoryDetail } from "@/usecase/brew/history/get-brew-history-detail";

export const metadata: Metadata = { title: "抽出履歴" };

const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/**
 * 抽出時の条件とメモを振り返る。
 */
export default async function BrewHistoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ brewId: string }>;
  searchParams: Promise<{ from?: string }>;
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

  const brew = await getBrewHistoryDetail(prisma, brewIdParsed.data);

  if (!brew) {
    notFound();
  }

  const { from } = await searchParams;

  const origin =
    originOptions.find((option) => option.value === brew.bean.originCode)
      ?.label ?? brew.bean.originCode;

  const roast =
    roastLevels.find((option) => option.value === brew.bean.roastLevel)
      ?.label ?? brew.bean.roastLevel;

  const processing =
    processingMethodOptions.find(
      (option) => option.value === brew.bean.processingMethodCode,
    )?.label ?? brew.bean.processingMethodCode;

  const varieties = brew.bean.varietyCodes
    .map(
      (code) =>
        varietyOptions.find((option) => option.value === code)?.label ?? code,
    )
    .join("、");

  const roastDays = calculateRoastDays(brew.roastDate, brew.startedAt);

  return (
    <main className="mx-auto w-full max-w-[760px] px-6 pt-8 pb-[60px] max-[520px]:px-4 max-[520px]:pt-[22px]">
      <Link
        href={from === "orders" ? "/barista/orders/history" : "/barista/brews"}
        className="font-bold text-[#60422f]"
      >
        ← 履歴に戻る
      </Link>
      <h1 className="mt-5 mb-1 font-semibold text-[clamp(25px,2.4vw,35px)]">
        {brew.beanName}
      </h1>
      <p className="text-sm text-[#806b5a]">
        {brew.completedAt && dateFormatter.format(brew.completedAt)}　
        {brew.orders.map(({ order }) => `#${order.orderNumber}`).join("・")}
      </p>
      <div className="mt-5 grid gap-4 [&_section]:rounded-[15px] [&_section]:border [&_section]:border-[#e8ded2] [&_section]:bg-[#fdfbf7] [&_section]:p-5 [&_h2]:mt-0 [&_h2]:text-lg [&_dl]:m-0 [&_dl>div]:flex [&_dl>div]:justify-between [&_dl>div]:gap-4 [&_dl>div]:border-b [&_dl>div]:border-[#f0e9e0] [&_dl>div]:py-2 [&_dt]:text-[#806b5a] [&_dd]:m-0 [&_dd]:text-right">
        <section>
          <h2>抽出条件</h2>
          <dl>
            <div>
              <dt>レシピ</dt>
              <dd>{brew.recipeName}</dd>
            </div>
            <div>
              <dt>杯数</dt>
              <dd>{brew.servings}杯分</dd>
            </div>
            <div>
              <dt>豆量</dt>
              <dd>{brew.coffeeGrams} g</dd>
            </div>
            <div>
              <dt>注湯量</dt>
              <dd>{brew.totalWaterGrams} g</dd>
            </div>
            <div>
              <dt>グラインダー</dt>
              <dd>{brew.grinderName}</dd>
            </div>
            <div>
              <dt>挽き目</dt>
              <dd>{brew.grindSetting}</dd>
            </div>
            <div>
              <dt>ドリッパー</dt>
              <dd>{brew.dripperName}</dd>
            </div>
            <div>
              <dt>湯温</dt>
              <dd>{brew.waterTemperature} ℃</dd>
            </div>
            <div>
              <dt>落ち切りの目安</dt>
              <dd>{formatTime(brew.drawdownTargetSeconds)}</dd>
            </div>
            <div>
              <dt>落ち切り時間</dt>
              <dd>
                {brew.drawdownSeconds === null
                  ? "—"
                  : formatTime(brew.drawdownSeconds)}
              </dd>
            </div>
            <div>
              <dt>開始日時</dt>
              <dd>
                {brew.startedAt ? dateFormatter.format(brew.startedAt) : "—"}
              </dd>
            </div>
          </dl>
        </section>
        <section>
          <h2>注湯手順</h2>
          <ol className="m-0 grid list-none gap-3 p-0">
            {brew.pours.map((pour) => (
              <li key={pour.position}>
                <div className="flex justify-between gap-3">
                  <span>
                    {pour.position}投目　{formatTime(pour.startSeconds)}
                  </span>
                  <strong>{pour.waterGrams} g</strong>
                </div>
                {pour.note && (
                  <p className="mt-1 mb-0 text-sm whitespace-pre-wrap text-[#806b5a]">
                    {pour.note}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2>豆の情報</h2>
          <BeanImage
            path={brew.bean.imagePath}
            className="mb-4 h-[120px] w-[160px]"
          />
          <dl>
            <div>
              <dt>店舗名</dt>
              <dd>{brew.bean.shopName}</dd>
            </div>
            <div>
              <dt>原産国</dt>
              <dd>{origin || "—"}</dd>
            </div>
            <div>
              <dt>農園</dt>
              <dd>{brew.bean.farmName || "—"}</dd>
            </div>
            <div>
              <dt>焙煎度</dt>
              <dd>{roast}</dd>
            </div>
            {brew.roastDate && (
              <div>
                <dt>焙煎日</dt>
                <dd>
                  {formatRoastDate(brew.roastDate)}
                  {roastDays !== null && `（焙煎から${roastDays}日）`}
                </dd>
              </div>
            )}
            <div>
              <dt>精製方法</dt>
              <dd>{processing || "—"}</dd>
            </div>
            <div>
              <dt>品種</dt>
              <dd>{varieties || "—"}</dd>
            </div>
            <div>
              <dt>味の説明</dt>
              <dd className="whitespace-pre-wrap">
                {brew.bean.description || "—"}
              </dd>
            </div>
          </dl>
        </section>
        <section>
          <h2>メモ</h2>
          <p className="mb-0 whitespace-pre-wrap">
            {brew.note || "メモはありません。"}
          </p>
        </section>
      </div>
    </main>
  );
}
