import { redirect } from "next/navigation";

export const instant = false;

/**
 * バリスタの入口から注文一覧へ移動する。
 */
export default function BaristaPage() {
  redirect("/barista/orders");
}
