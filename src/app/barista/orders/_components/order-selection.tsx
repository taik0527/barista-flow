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
    <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-start gap-6 max-[767px]:flex max-[767px]:flex-col max-[767px]:items-stretch max-[767px]:gap-2">
      <section
        className="min-w-0 rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] p-6 shadow-[0_5px_25px_#6b4b2e09] max-[767px]:px-4 max-[767px]:py-5"
        aria-labelledby="orders-title"
      >
        <div className="mb-5 flex items-center justify-between gap-3 max-[767px]:mb-4 [&_h1]:m-0 [&_h1]:text-[20px]">
          <h1
            className="mt-3 mb-[7px] font-[family-name:var(--font-display)] text-[clamp(25px,2.4vw,35px)] leading-[1.5] tracking-[0.04em]"
            id="orders-title"
          >
            注文一覧
          </h1>
          <ModalButton triggerLabel="注文を追加する" title="注文を追加する">
            <CreateOrderForm beans={beans} />
          </ModalButton>
        </div>
        {orders.length === 0 ? (
          <p>受付済みの注文はありません。</p>
        ) : (
          <ul className="m-0 grid list-none gap-[10px] p-0">
            {orders.map((order) => (
              <li
                key={order.id}
                className="flex items-center justify-between gap-3 rounded-[9px] bg-[#f8f2ea] p-[14px] [&_time]:mt-[6px] [&_time]:block [&_time]:text-[12px] [&_time]:text-[#806b5a]"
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
                  <span>
                    <strong>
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
