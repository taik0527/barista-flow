import { BaristaHeader } from "@/app/barista/_components/barista-header";

/**
 * 管理画面に共通ヘッダーを表示する。
 */
export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <BaristaHeader />
      {children}
    </>
  );
}
