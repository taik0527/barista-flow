import type { getAvailableBeans } from "@/usecase/bean/get-available-beans";

/**
 * 注文画面に表示する豆の情報を定義する。
 */
export type AvailableBean = Omit<
  Awaited<ReturnType<typeof getAvailableBeans>>[number],
  "id"
> & { id: string };
