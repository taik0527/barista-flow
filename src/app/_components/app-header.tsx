import type { ReactNode } from "react";

import Image from "next/image";
import Link from "next/link";

/**
 * サービス共通のロゴと操作をヘッダーに表示する。
 */
export function AppHeader({
  href,
  onBrandClick,
  children,
}: {
  href: string;
  onBrandClick?: () => void;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#e8ded2] bg-[#fdfbf7]">
      <div className="mx-auto flex min-h-16 w-full max-w-[1440px] items-center justify-between px-8 max-[767px]:px-3">
        <Link
          href={href}
          onClick={onBrandClick}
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
        {children}
      </div>
    </header>
  );
}
