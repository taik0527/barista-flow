import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { calculateRoastDays } from "@/domain/bean/roast-date";
import { getBrewHistory } from "@/usecase/brew/history/get-brew-history";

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
 * 抽出履歴のデータを取得して表示する。
 */
export default async function BrewHistoryPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const brews = await getBrewHistory(prisma);

  return (
    <main className="mx-auto w-full max-w-[900px] px-6 pt-8 pb-[60px] max-[520px]:px-4 max-[520px]:pt-[22px]">
      <h1 className="font-semibold text-[clamp(25px,2.4vw,35px)]">抽出履歴</h1>
      <section aria-label="抽出履歴" className="mt-5">
        {brews.length === 0 && <p>抽出履歴はありません。</p>}
        <ul className="m-0 grid list-none gap-3 p-0">
          {brews.map((brew) => {
            const roastDays = calculateRoastDays(
              brew.roastDate,
              brew.startedAt,
            );

            return (
              <li
                key={brew.id}
                className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7]"
              >
                <Link
                  href={`/barista/brews/${brew.id}/history`}
                  className="block p-5 text-[#382319] no-underline hover:bg-[#f8f2ea]"
                >
                  <time
                    className="text-sm text-[#806b5a]"
                    dateTime={brew.completedAt?.toISOString()}
                  >
                    {brew.completedAt && dateFormatter.format(brew.completedAt)}
                  </time>
                  <p className="mt-2 mb-1 font-bold">{brew.beanName}　›</p>
                  <p className="m-0 text-sm text-[#806b5a]">
                    {brew.recipeName}　
                    {brew.orders
                      .map(({ order }) => `#${order.orderNumber}`)
                      .join("・")}
                    {roastDays !== null && ` ・ 焙煎から${roastDays}日`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
