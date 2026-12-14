import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageLoading } from "@/app/_components/page-loading";
import { requireBarista } from "@/lib/auth/require-barista";
import { getCurrentBrew } from "@/usecase/brew/progress/get-current-brew";
import { getAvailableBeans } from "@/usecase/bean/get-available-beans";
import { getPendingOrders } from "@/usecase/order/get-pending-orders";
import { OrderSelection } from "./_components/order-selection";
import { getBrewOptions } from "@/app/barista/orders/_data/brew-options";

export const metadata: Metadata = { title: "注文一覧" };

const orderTimeFormatter = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/**
 * 注文画面のデータを取得して表示する。
 */
async function OrdersContent() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const orders = await getPendingOrders(prisma);

  const beans = await getAvailableBeans(prisma);

  const activeBrew = await getCurrentBrew(prisma);

  const options = await getBrewOptions(prisma);

  return (
    <main className="min-h-[calc(100dvh-64px)] px-6 pt-8 pb-[60px] max-[767px]:min-h-[calc(100dvh-56px)] max-[767px]:px-4 max-[767px]:pt-[22px] max-[767px]:pb-9">
      {activeBrew && (
        <div className="mb-5 flex justify-end">
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#603d2a] px-[18px] py-[10px] font-bold text-[#fffaf3] no-underline hover:bg-[#79523a] max-[767px]:w-full focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
            href={`/barista/brews/${activeBrew.id}/active`}
          >
            抽出に戻る
          </Link>
        </div>
      )}
      <OrderSelection
        activeBrewId={activeBrew?.id.toString()}
        beans={beans.map((bean) => ({ ...bean, id: bean.id.toString() }))}
        options={options}
        orders={orders.map((order) => ({
          id: order.id.toString(),
          beanId: order.beanId.toString(),
          orderNumber: order.orderNumber,
          beanName: order.bean.name,
          createdAt: order.createdAt.toISOString(),
          formattedTime: orderTimeFormatter.format(order.createdAt),
        }))}
      />
    </main>
  );
}

/**
 * 受付済みの注文一覧を表示する。
 */
export default function OrdersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <OrdersContent />
    </Suspense>
  );
}
