"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  primaryLinkClassName,
  textActionClassName,
} from "@/app/_components/button-styles";
import { ModalButton } from "@/app/_components/modal-button";
import { AppHeader } from "@/app/_components/app-header";
import { cancelOrder } from "../../_actions/cancel-order";
import { NicknameForm } from "../../_components/nickname-form";

type CustomerOrder = {
  id: string;
  orderNumber: number;
  status: "PENDING" | "PREPARING" | "BREWING" | "COMPLETED" | "CANCELLED";
  cancelReason: "CUSTOMER" | "BARISTA" | "SESSION_CANCELLED" | "EXPIRED" | null;
  beanName: string;
  createdAt: string;
  sessionTime: string | null;
};

/**
 * 注文履歴と受付中の注文状況を表示する。
 */
export function CustomerOrderHistory({
  nickname,
  orders,
}: {
  nickname: string;
  orders: CustomerOrder[];
}) {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const router = useRouter();

  const active = orders.some((order) =>
    ["PENDING", "PREPARING", "BREWING"].includes(order.status),
  );

  useEffect(() => {
    if (!active) {
      return;
    }

    const timer = window.setInterval(() => router.refresh(), 15_000);

    return () => window.clearInterval(timer);
  }, [active, router]);

  return (
    <>
      <AppHeader href="/order">
        <ModalButton
          triggerLabel={nickname}
          triggerClassName={textActionClassName}
          title="ニックネームを変更"
        >
          <NicknameForm nickname={nickname} />
        </ModalButton>
      </AppHeader>
      <main className="mx-auto w-full max-w-[760px] px-6 py-10 text-[#382319] max-[520px]:px-4">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h1 className="m-0 text-2xl font-semibold">注文履歴</h1>
          {!active && (
            <Link href="/order/new" className={primaryLinkClassName}>
              注文する
            </Link>
          )}
        </div>
        <div className="grid gap-3">
          {orders.map((order) => (
            <section
              key={order.id}
              className="rounded-xl border border-[#e8ded2] bg-[#fdfbf7] p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="m-0 text-xl font-semibold">
                  注文 #{order.orderNumber}
                </h2>
                <span className="text-sm text-[#806b5a]">
                  {order.status === "PENDING"
                    ? "受付済み"
                    : order.status === "PREPARING" || order.status === "BREWING"
                      ? "準備中"
                      : order.status === "COMPLETED"
                        ? "完成"
                        : "キャンセル"}
                </span>
              </div>
              <p className="mt-4 mb-1 text-lg">{order.beanName}</p>
              <p className="m-0 text-sm text-[#806b5a]">
                {order.createdAt} に注文
                {order.sessionTime && ` · ${order.sessionTime} の回`}
              </p>
              {(order.status === "PREPARING" || order.status === "BREWING") && (
                <p className="mt-4 mb-0">
                  準備を始めました。6階へお越しください。
                </p>
              )}
              {order.cancelReason === "SESSION_CANCELLED" && (
                <p className="mt-4 mb-0">
                  申し訳ありません。この回は中止になりました。別の回をご注文ください。
                </p>
              )}
              {order.cancelReason === "EXPIRED" && (
                <p className="mt-4 mb-0">
                  申し訳ありません。当日中にご用意できませんでした。改めてご注文ください。
                </p>
              )}
              {order.status === "PENDING" && (
                <button
                  type="button"
                  className={`${textActionClassName} mt-3`}
                  disabled={pending}
                  onClick={async () => {
                    setError(null);

                    setPending(true);

                    try {
                      const result = await cancelOrder(order.id);

                      if (result.status === "error") {
                        setError(result.message);
                      }

                      router.refresh();
                    } catch {
                      setError("キャンセルできませんでした。");
                    } finally {
                      setPending(false);
                    }
                  }}
                >
                  注文をキャンセル
                </button>
              )}
            </section>
          ))}
        </div>
        {error && (
          <p role="alert" className="mt-4 text-[#a4372b]">
            {error}
          </p>
        )}
      </main>
    </>
  );
}
