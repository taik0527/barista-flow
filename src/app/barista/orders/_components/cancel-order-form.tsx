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
        className="min-h-11 cursor-pointer rounded-md border-0 bg-transparent px-2 text-sm text-[#765a48] hover:bg-[#efe5da] disabled:opacity-50 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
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
