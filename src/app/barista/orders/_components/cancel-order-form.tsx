"use client";

import { useState } from "react";

import { cancelOrder } from "../_actions/cancel-order";
/**
 * 受付済み注文のキャンセルボタンを表示する。
 */
export function CancelOrderForm({
  orderId,
  orderNumber,
}: {
  orderId: string;
  orderNumber: number;
}) {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await cancelOrder(formData);

          if (result.status === "error") {
            setError(result.message);
          }
        } catch {
          setError("キャンセルできませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
    >
      <input type="hidden" name="orderId" value={orderId} />
      <button
        className="cursor-pointer rounded-[7px] border border-[#d8c7b6] bg-transparent px-[10px] py-2 text-[#60422f] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
        type="submit"
        disabled={pending}
        aria-label={`注文 ${orderNumber} をキャンセル`}
      >
        {pending ? "キャンセル中…" : "キャンセル"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
