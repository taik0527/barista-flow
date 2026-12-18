"use client";

import { useEffect, useId, useRef, useState } from "react";

import { cancelOrder } from "../_actions/cancel-order";
/**
 * 受付済み注文の操作メニューとキャンセルボタンを表示する。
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

  const [open, setOpen] = useState(false);

  const menu = useRef<HTMLDivElement>(null);

  const trigger = useRef<HTMLButtonElement>(null);

  const menuId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      const inside = target instanceof Node && menu.current?.contains(target);

      if (!inside) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);

        trigger.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);

    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);

      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div className="relative shrink-0" ref={menu}>
      <button
        ref={trigger}
        className="flex size-11 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-xl text-[#806b5a] hover:bg-[#efe5da] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
        type="button"
        aria-label={`注文 ${orderNumber} の操作`}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((previous) => !previous)}
      >
        <span aria-hidden="true">⋯</span>
      </button>
      {open && (
        <form
          id={menuId}
          className="absolute top-full right-0 z-20 mt-1 min-w-36 rounded-lg border border-[#e8ded2] bg-[#fdfbf7] p-1 shadow-[0_8px_24px_#3823191a]"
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
            className="flex min-h-11 w-full cursor-pointer items-center rounded-md border-0 bg-transparent px-3 text-left text-sm text-[#765a48] hover:bg-[#efe5da] disabled:opacity-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#c99b70]"
            type="submit"
            disabled={pending}
            aria-label={`注文 ${orderNumber} をキャンセル`}
          >
            {pending ? "キャンセル中…" : "キャンセル"}
          </button>
          {error && (
            <p className="px-3 text-sm text-[#a4372b]" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
