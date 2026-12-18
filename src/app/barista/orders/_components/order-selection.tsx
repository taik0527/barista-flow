"use client";

import { useState } from "react";

import { textActionClassName } from "@/app/_components/button-styles";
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
    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start gap-10 max-[767px]:grid-cols-1 max-[767px]:gap-10">
      <section className="min-w-0" aria-labelledby="orders-title">
        <div className="flex min-h-16 items-center justify-between gap-3 border-b border-[#bba99a] pb-4">
          <h1
            className="m-0 font-[family-name:var(--font-display)] text-[clamp(1.5rem,2.2vw,2rem)] leading-normal text-[#382319]"
            id="orders-title"
          >
            注文一覧
          </h1>
          <ModalButton
            triggerLabel="追加"
            triggerClassName={textActionClassName}
            title="注文を追加"
          >
            <CreateOrderForm beans={beans} />
          </ModalButton>
        </div>
        {orders.length === 0 ? (
          <p className="mt-6 text-sm text-[#806b5a]">
            受付済みの注文はありません。
          </p>
        ) : (
          <ul className="m-0 list-none p-0">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex min-h-20 items-center justify-between gap-2 border-b border-[#dfd2c5] px-3 py-3 transition-colors has-[:checked]:bg-[#ebe0d3] max-[400px]:px-1"
              >
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 max-[400px]:gap-2 [&:has(input:disabled)]:cursor-default [&:has(input:disabled)]:opacity-50">
                  <input
                    type="checkbox"
                    className="size-4 shrink-0 accent-[#603d2a]"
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
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-baseline gap-3 max-[520px]:gap-2">
                      <span className="shrink-0 text-sm text-[#806b5a] tabular-nums">
                        #{order.orderNumber}
                      </span>
                      <strong className="min-w-0 break-words font-[family-name:var(--font-display)] text-lg font-medium leading-snug text-[#382319] sm:text-xl">
                        {order.beanName}
                      </strong>
                    </span>
                    <time
                      className="mt-1 block text-xs text-[#806b5a] tabular-nums"
                      dateTime={order.createdAt}
                    >
                      {order.formattedTime}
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
