import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { textActionClassName } from "@/app/_components/button-styles";
import { requireBarista } from "@/lib/auth/require-barista";
import { getCurrentBrew } from "@/usecase/brew/progress/get-current-brew";
import { getAvailableBeans } from "@/usecase/bean/get-available-beans";
import { getPendingOrders } from "@/usecase/order/get-pending-orders";
import { OrderSelection } from "./_components/order-selection";
import { formatOrderTime } from "./_components/format-order-time";
import { getBrewOptions } from "@/app/barista/orders/_data/brew-options";

export const metadata: Metadata = { title: "注文" };

/**
 * 注文画面のデータを取得して表示する。
 */
export default async function OrdersPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const [orders, beans, activeBrew, options] = await Promise.all([
    getPendingOrders(prisma),
    getAvailableBeans(prisma),
    getCurrentBrew(prisma),
    getBrewOptions(prisma),
  ]);

  const now = new Date();

  return (
    <>
      <header className="border-b border-[#e8ded2] bg-[#fdfbf7]">
        <div className="mx-auto flex min-h-16 w-full max-w-[1440px] items-center justify-between px-8 max-[767px]:px-3">
          <Link
            href="/barista/orders"
            className="inline-flex min-h-11 items-center font-[family-name:var(--font-display)] text-[22px] leading-none text-[#382319] no-underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
          >
            <Image
              src="/images/barista-flow-mark.png"
              alt=""
              width={48}
              height={48}
              className="size-12 object-contain"
            />
            <span>Barista Flow</span>
          </Link>
          <Link href="/barista/beans" className={textActionClassName}>
            管理
          </Link>
        </div>
      </header>
      <main className="mx-auto min-h-[calc(100dvh-64px)] w-full max-w-[1440px] px-10 pt-6 pb-[60px] max-[767px]:px-5 max-[767px]:pt-5 max-[767px]:pb-9">
        {activeBrew && (
          <div className="mb-5 flex justify-end">
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#603d2a] px-[18px] py-[10px] font-bold text-[#fffaf3] no-underline hover:bg-[#79523a] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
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
            formattedTime: formatOrderTime(order.createdAt, now),
          }))}
        />
      </main>
    </>
  );
}
