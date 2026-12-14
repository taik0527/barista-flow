import { Suspense } from "react";

import {
  SettingsNavigation,
  SettingsNavigationFallback,
} from "./_components/settings-navigation";

/**
 * 設定画面の共通ナビゲーションを表示する。
 */
export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100dvh-64px)] max-[820px]:block max-[767px]:min-h-[calc(100dvh-56px)]">
      <Suspense fallback={<SettingsNavigationFallback />}>
        <SettingsNavigation />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
