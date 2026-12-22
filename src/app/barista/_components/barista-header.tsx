"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";
import Link from "next/link";

/**
 * バリスタ画面の移動先を定義する。
 */
const navigationGroups = [
  {
    label: "注文",
    items: [{ href: "/barista/orders", label: "注文一覧" }],
  },
  {
    label: "履歴",
    items: [
      { href: "/barista/orders/history", label: "注文履歴" },
      { href: "/barista/brews", label: "抽出履歴" },
    ],
  },
  {
    label: "管理",
    items: [
      { href: "/barista/beans", label: "豆" },
      { href: "/barista/recipes", label: "レシピ" },
      { href: "/barista/equipment", label: "器具" },
      { href: "/barista/sessions", label: "抽出予定" },
    ],
  },
];

/**
 * バリスタ画面共通のヘッダーとナビゲーションを表示する。
 */
export function BaristaHeader() {
  const [open, setOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      const inside = menuRef.current?.contains(target);

      if (!inside) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);

        buttonRef.current?.focus();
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
    <header className="sticky top-0 z-20 border-b border-[#e8ded2] bg-[#fdfbf7]">
      <div className="mx-auto flex min-h-16 w-full max-w-[1440px] items-center justify-between px-8 max-[767px]:px-3">
        <Link
          href="/barista/orders"
          onClick={() => setOpen(false)}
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
        <div className="relative" ref={menuRef}>
          <button
            ref={buttonRef}
            type="button"
            aria-label={open ? "メニューを閉じる" : "メニューを開く"}
            aria-expanded={open}
            aria-controls="barista-navigation"
            className="flex size-11 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-[#604534] transition-colors hover:bg-[#f2eae0] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#c99b70]"
            onClick={() => setOpen((previous) => !previous)}
          >
            {open ? (
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M5 5L19 19M19 5L5 19"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M4 7H20M4 12H20M4 17H20"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
          {open && (
            <nav
              id="barista-navigation"
              aria-label="メインメニュー"
              className="absolute right-0 top-[calc(100%+8px)] w-56 max-w-[calc(100vw-24px)] rounded-xl border border-[#e8ded2] bg-[#fdfbf7] p-3 shadow-[0_12px_32px_#3823191a]"
            >
              {navigationGroups.map((group, index) => (
                <div
                  key={group.label}
                  className={
                    index > 0 ? "mt-2 border-t border-[#eee5dc] pt-2" : ""
                  }
                >
                  {index > 0 && (
                    <p className="m-0 px-3 pt-1 pb-1 text-xs text-[#9a8271]">
                      {group.label}
                    </p>
                  )}
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-[#503b2d] no-underline transition-colors hover:bg-[#f2eae0] focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-[#c99b70]"
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              ))}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
