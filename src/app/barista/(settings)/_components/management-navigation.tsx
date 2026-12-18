"use client";

import { useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * 管理画面の移動先を定義する。
 */
const navigationGroups = [
  {
    label: "履歴",
    items: [
      { href: "/barista/orders/history", label: "注文履歴" },
      { href: "/barista/brews", label: "抽出履歴" },
    ],
  },
  {
    label: "設定",
    items: [
      { href: "/barista/beans", label: "豆" },
      { href: "/barista/recipes", label: "レシピ" },
      { href: "/barista/equipment", label: "器具" },
    ],
  },
];

/**
 * 管理画面のナビゲーションを表示する。
 */
function NavigationLinks({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);

  return (
    <nav
      className="sticky top-0 flex h-dvh w-[200px] flex-[0_0_200px] flex-col bg-[#503423] px-4 py-8 max-[820px]:static max-[820px]:h-auto max-[820px]:w-full max-[820px]:p-3"
      aria-label="管理メニュー"
    >
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/barista/orders"
          className="flex min-h-11 items-center rounded-lg px-3 font-semibold text-[#f7ecdf] no-underline hover:bg-[#684835] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#c99b70]"
        >
          ← 注文へ
        </Link>
        <button
          type="button"
          className="hidden min-h-11 cursor-pointer rounded-lg border border-[#a58976] bg-transparent px-3 text-sm font-semibold text-[#f7ecdf] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#c99b70] max-[820px]:inline-flex max-[820px]:items-center"
          aria-expanded={open}
          aria-controls="management-navigation-links"
          onClick={() => setOpen((previous) => !previous)}
        >
          {open ? "メニューを閉じる" : "メニューを開く"}
        </button>
      </div>
      <div
        id="management-navigation-links"
        className={`mt-7 flex flex-col gap-6 max-[820px]:mt-3 max-[820px]:gap-3 ${open ? "max-[820px]:flex" : "max-[820px]:hidden"}`}
      >
        {navigationGroups.map((group) => (
          <div key={group.label}>
            <p className="m-0 px-3 text-xs font-semibold text-[#cbb5a5]">
              {group.label}
            </p>
            <div className="mt-2 flex flex-col gap-1 max-[820px]:flex-row max-[820px]:flex-wrap">
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-11 items-center rounded-lg px-[14px] py-3 font-semibold text-[#f7ecdf] no-underline hover:bg-[#684835] [&[aria-current]]:bg-[#f1e5d6] [&[aria-current]]:text-[#503423] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#c99b70] max-[820px]:px-3 max-[820px]:text-sm"
                  aria-current={
                    pathname === item.href ||
                    pathname?.startsWith(`${item.href}/`)
                      ? "page"
                      : undefined
                  }
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}

/**
 * 現在の管理画面を示すナビゲーションを表示する。
 */
export function ManagementNavigation() {
  const pathname = usePathname();

  return <NavigationLinks key={pathname} pathname={pathname} />;
}

/**
 * 現在の画面を判定するまでナビゲーションを表示する。
 */
export function ManagementNavigationFallback() {
  return (
    <div
      aria-hidden="true"
      className="sticky top-0 h-dvh w-[200px] flex-[0_0_200px] bg-[#503423] max-[820px]:static max-[820px]:h-[68px] max-[820px]:w-full"
    />
  );
}
