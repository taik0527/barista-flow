import { Suspense } from "react";

import {
  ManagementNavigation,
  ManagementNavigationFallback,
} from "./_components/management-navigation";

/**
 * 管理画面の共通ナビゲーションを表示する。
 */
export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh max-[820px]:block">
      <Suspense fallback={<ManagementNavigationFallback />}>
        <ManagementNavigation />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
