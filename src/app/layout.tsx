import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Barista Flow",
    template: "%s | Barista Flow",
  },
  description: "社内コーヒーの注文・抽出・記録を管理するアプリ。",
};

/**
 * 共通のページレイアウトを表示する。
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja">
      <body className="m-0 bg-[#f5f0e8] font-[family-name:var(--font-app)] text-[14px] text-[#382319] [color-scheme:light]">
        {children}
      </body>
    </html>
  );
}
