"use client";

import { useEffect, useId, useRef, useState } from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * バリスタ画面のメニューを定義する。
 */
const navigationItems = [
  {
    href: "/barista/orders",
    label: "注文一覧",
    paths: ["/barista/orders"],
  },
  {
    href: "/barista/orders/history",
    label: "注文履歴",
    paths: ["/barista/orders/history"],
  },
  {
    href: "/barista/brews",
    label: "抽出履歴",
    paths: ["/barista/brews"],
  },
  {
    href: "/barista/beans",
    label: "設定",
    paths: ["/barista/beans", "/barista/equipment", "/barista/recipes"],
  },
];

/**
 * 画面幅に応じたヘッダーとメニューを表示する。
 */
function HeaderContent({ pathname }: { pathname: string | null }) {
  const [open, setOpen] = useState(false);

  const header = useRef<HTMLElement>(null);

  const button = useRef<HTMLButtonElement>(null);

  const menuId = useId();

  const currentPath =
    pathname?.startsWith("/barista/brews/") && !pathname.endsWith("/history")
      ? "/barista/orders"
      : pathname;

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) {
        return;
      }

      const inside = header.current?.contains(target);

      if (!inside) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);

    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open]);

  return (
    <header
      ref={header}
      className="relative z-20 border-b border-[#e8ded2] bg-[#fdfbf7]"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);

          button.current?.focus();
        }
      }}
    >
      <div className="mx-auto flex min-h-16 max-w-[1250px] items-center justify-center px-6 max-[767px]:min-h-14 max-[767px]:justify-end max-[767px]:px-4">
        <button
          ref={button}
          type="button"
          className="hidden text-[#60422f] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70] max-[767px]:flex max-[767px]:size-11 max-[767px]:cursor-pointer max-[767px]:items-center max-[767px]:justify-center max-[767px]:rounded-lg max-[767px]:border-0 max-[767px]:bg-transparent max-[767px]:p-[10px] [&_svg]:size-6 [&_svg]:stroke-current [&_svg]:stroke-[1.8] [&_svg]:[stroke-linecap:round]"
          aria-label={open ? "メニューを閉じる" : "メニューを開く"}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((previous) => !previous)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d={open ? "M6 6l12 12M18 6 6 18" : "M4 6h16M4 12h16M4 18h16"}
            />
          </svg>
        </button>
        <nav
          id={menuId}
          className="flex items-center gap-2 max-[767px]:absolute max-[767px]:top-[calc(100%+8px)] max-[767px]:right-4 max-[767px]:hidden max-[767px]:w-[min(220px,calc(100vw-32px))] max-[767px]:rounded-[10px] max-[767px]:border max-[767px]:border-[#e8ded2] max-[767px]:bg-[#fdfbf7] max-[767px]:p-2 max-[767px]:shadow-[0_8px_24px_#3823191a] max-[767px]:data-[open=true]:flex max-[767px]:data-[open=true]:flex-col max-[767px]:data-[open=true]:items-stretch"
          data-open={open}
          aria-label="メインメニュー"
        >
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-11 min-w-[88px] items-center justify-center rounded-lg px-[18px] py-[10px] font-bold text-[#60422f] no-underline hover:bg-[#f1e5d6] [&[aria-current]]:bg-[#f1e5d6] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70] max-[767px]:justify-start"
              aria-current={
                currentPath &&
                item.paths.some(
                  (path) =>
                    currentPath === path ||
                    (path !== "/barista/orders" &&
                      currentPath.startsWith(`${path}/`)),
                )
                  ? "location"
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

/**
 * 現在の画面に応じたヘッダーを表示する。
 */
export function BaristaHeader() {
  const pathname = usePathname();

  return <HeaderContent key={pathname} pathname={pathname} />;
}

/**
 * 画面の判定を待つ間のヘッダーを表示する。
 */
export function BaristaHeaderFallback() {
  return <HeaderContent pathname={null} />;
}
