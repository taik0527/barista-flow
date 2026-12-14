import { redirect } from "next/navigation";

/**
 * 旧抽出準備画面から注文画面へ移動する。
 */
export default function NewBrewPage() {
  redirect("/barista/orders");
}
