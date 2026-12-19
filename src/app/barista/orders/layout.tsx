import { BaristaHeader } from "@/app/barista/_components/barista-header";

/**
 * 注文画面に共通ヘッダーを表示する。
 */
export default function OrdersLayout({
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
