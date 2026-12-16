"use client";

import { useState } from "react";

import { ModalButton } from "@/app/_components/modal-button";
import { CancelOrderForm } from "./cancel-order-form";
import { CreateOrderForm } from "./create-order-form";
import { BrewSettings } from "./brew-settings";
import type { getBrewOptions } from "@/app/barista/orders/_data/brew-options";
import type { AvailableBean } from "./order-types";

type Order = {
  id: string;
  beanId: string;
  orderNumber: number;
  beanName: string;
  createdAt: string;
  formattedTime: string;
};

/**
 * 抽出する注文を選択する。
 */
export function OrderSelection({
  orders,
  activeBrewId,
  beans,
  options,
}: {
  orders: Order[];
  activeBrewId?: string;
  beans: AvailableBean[];
  options: Awaited<ReturnType<typeof getBrewOptions>>;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [beanRevision, setBeanRevision] = useState(0);

  const selected = orders.filter((order) => selectedIds.includes(order.id));

  const beanId = selected[0]?.beanId;

  return (
    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start gap-5 max-[767px]:grid-cols-1 max-[767px]:gap-4">
      <section
        className="min-w-0 rounded-xl border border-[#e8ded2] bg-[#fdfbf7] p-6 max-[767px]:px-4 max-[767px]:py-5"
        aria-labelledby="orders-title"
      >
        <div className="mb-5 flex items-center justify-between gap-3 max-[767px]:mb-4">
          <h1
            className="m-0 text-xl font-semibold leading-normal tracking-[0.04em]"
            id="orders-title"
          >
            注文一覧
          </h1>
          <ModalButton triggerLabel="注文を追加" title="注文を追加">
            <CreateOrderForm beans={beans} />
          </ModalButton>
        </div>
        {orders.length === 0 ? (
          <p>受付済みの注文はありません。</p>
        ) : (
          <ul className="m-0 grid list-none gap-2 p-0">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[#e8ded2] bg-[#fdfbf7] px-4 py-3 transition-colors has-[:checked]:border-[#9d7961] has-[:checked]:bg-[#f8f2ea] max-[400px]:px-3 [&_time]:mt-1 [&_time]:block [&_time]:text-xs [&_time]:text-[#806b5a]"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 [&:has(input:disabled)]:cursor-default [&:has(input:disabled)]:opacity-50">
                  <input
                    type="checkbox"
                    className="accent-[#603d2a]"
                    checked={selected.some((item) => item.id === order.id)}
                    disabled={Boolean(beanId && beanId !== order.beanId)}
                    onChange={(event) => {
                      const current = selected.map((item) => item.id);

                      const next = event.target.checked
                        ? [...current, order.id]
                        : current.filter((id) => id !== order.id);

                      const nextBean = orders.find((item) =>
                        next.includes(item.id),
                      )?.beanId;

                      if (nextBean !== beanId) {
                        setBeanRevision((value) => value + 1);
                      }

                      setSelectedIds(next);
                    }}
                  />
                  <span className="min-w-0">
                    <strong className="block break-words">
                      #{order.orderNumber}　{order.beanName}
                    </strong>
                    <time dateTime={order.createdAt}>
                      受付：{order.formattedTime}
                    </time>
                  </span>
                </label>
                <CancelOrderForm
                  orderId={order.id}
                  orderNumber={order.orderNumber}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
      <BrewSettings
        selected={selected}
        beanRevision={beanRevision}
        options={options}
        activeBrewId={activeBrewId}
      />
    </div>
  );
}
