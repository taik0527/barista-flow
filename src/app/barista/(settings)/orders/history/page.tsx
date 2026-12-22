import { prisma } from "@/lib/prisma";

import type { Metadata } from "next";

import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { getOrderHistory } from "@/usecase/order/get-order-history";

export const metadata: Metadata = { title: "注文履歴" };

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
 * 完成・キャンセルした注文の履歴を表示する。
 */
export default async function OrderHistoryPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const orders = await getOrderHistory(prisma);

  return (
    <main className="mx-auto w-full max-w-[900px] px-6 pt-8 pb-[60px] max-[520px]:px-4 max-[520px]:pt-[22px]">
      <h1 className="font-semibold text-[clamp(25px,2.4vw,35px)]">注文履歴</h1>
      <section aria-label="注文履歴" className="mt-5">
        {orders.length === 0 && <p>注文履歴はありません。</p>}
        <ul className="m-0 grid list-none gap-3 p-0">
          {orders.map((order) => (
            <li
              key={order.orderNumber}
              className="rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7]"
            >
              {order.brewOrder ? (
                <Link
                  href={`/barista/brews/${order.brewOrder.brewId}/history?from=orders`}
                  className="block p-5 text-[#382319] no-underline hover:bg-[#f8f2ea]"
                >
                  <span className="text-sm text-[#806b5a]">
                    {dateFormatter.format(order.createdAt)}　完成
                  </span>
                  <p className="mt-2 mb-0 font-bold">
                    #{order.orderNumber}　{order.brewOrder.brew.beanName}　›
                  </p>
                  {order.customer && (
                    <p className="mt-1 mb-0 text-sm text-[#806b5a]">
                      {order.customer.nickname}
                    </p>
                  )}
                </Link>
              ) : (
                <div className="p-5">
                  <span className="text-sm text-[#806b5a]">
                    {dateFormatter.format(order.createdAt)}　
                    {order.status === "CANCELLED" ? "キャンセル" : "完成"}
                  </span>
                  <p className="mt-2 mb-0 font-bold">
                    #{order.orderNumber}　{order.bean.name}
                  </p>
                  {order.customer && (
                    <p className="mt-1 mb-0 text-sm text-[#806b5a]">
                      {order.customer.nickname}
                    </p>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
