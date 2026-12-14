import { Suspense } from "react";

import {
  BaristaHeader,
  BaristaHeaderFallback,
} from "./_components/barista-header";

/**
 * バリスタ画面の共通ヘッダーを表示する。
 */
export default function BaristaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<BaristaHeaderFallback />}>
        <BaristaHeader />
      </Suspense>
      <div className="min-w-0">{children}</div>
    </>
  );
}
