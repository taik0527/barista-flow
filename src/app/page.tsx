import { redirect } from "next/navigation";

export const instant = false;

/**
 * アプリの入口から注文一覧へ移動する。
 */
export default function Home() {
  redirect("/barista/orders");
}
