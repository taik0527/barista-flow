/**
 * 小数第1位の量を誤差なく合計する。
 */
export function sumGrams<T>(
  items: readonly T[],
  getGrams: (item: T) => number,
) {
  return (
    items.reduce((total, item) => total + Math.round(getGrams(item) * 10), 0) /
    10
  );
}
