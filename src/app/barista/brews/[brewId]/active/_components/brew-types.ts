import type { getActiveBrew } from "@/usecase/brew/progress/get-active-brew";

/**
 * 抽出画面で表示・操作する記録を定義する。
 */
export type ActiveBrew = Omit<
  NonNullable<Awaited<ReturnType<typeof getActiveBrew>>>,
  "id"
> & { id: string };
