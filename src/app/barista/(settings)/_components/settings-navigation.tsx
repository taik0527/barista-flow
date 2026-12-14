"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * 設定画面の移動先を定義する。
 */
const navigationItems = [
  { href: "/barista/beans", label: "豆" },
  { href: "/barista/equipment", label: "器具" },
  { href: "/barista/recipes", label: "レシピ" },
];

/**
 * 設定画面のナビゲーションを表示する。
 */
function NavigationLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav
      className="sticky top-0 flex h-[calc(100dvh-64px)] w-[200px] flex-[0_0_200px] flex-col bg-[#503423] px-4 py-8 max-[820px]:static max-[820px]:h-auto max-[820px]:w-full max-[820px]:gap-1 max-[820px]:p-3"
      aria-label="設定メニュー"
    >
      <div className="flex flex-col gap-2 max-[820px]:flex-row max-[820px]:gap-1 max-[820px]:overflow-x-auto">
        {navigationItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex min-h-12 items-center rounded-lg px-[14px] py-3 font-semibold text-[#f7ecdf] no-underline hover:bg-[#684835] [&[aria-current]]:bg-[#f1e5d6] [&[aria-current]]:text-[#503423] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#c99b70] max-[820px]:min-h-[42px] max-[820px]:flex-[1_0_auto] max-[820px]:justify-center max-[820px]:px-3 max-[820px]:py-[10px] max-[820px]:text-[12px] max-[820px]:whitespace-nowrap"
            aria-current={
              pathname === item.href || pathname?.startsWith(`${item.href}/`)
                ? "location"
                : undefined
            }
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/**
 * 現在の設定画面を示すナビゲーションを表示する。
 */
export function SettingsNavigation() {
  const pathname = usePathname();

  return <NavigationLinks pathname={pathname} />;
}

/**
 * 現在の画面を判定するまでナビゲーションを表示する。
 */
export function SettingsNavigationFallback() {
  return <NavigationLinks pathname={null} />;
}
