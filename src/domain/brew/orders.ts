export type BrewOrder = {
  id: bigint;
  beanId: bigint;
  status: "PENDING" | "PREPARING" | "BREWING" | "COMPLETED" | "CANCELLED";
  bean: { name: string };
};

/**
 * 抽出対象がすべて受付済みで、同じ豆の注文であることを確認する。
 */
export function validateBrewOrders(
  requestedIds: bigint[],
  orders: BrewOrder[],
) {
  const requested = new Set(requestedIds);

  const found = new Set(orders.map((order) => order.id));

  const allRequested = requestedIds.every((id) => found.has(id));

  const allPending = orders.every((order) => order.status === "PENDING");

  const sameBean =
    orders.length > 0 &&
    orders.every((order) => order.beanId === orders[0].beanId);

  if (
    requestedIds.length === 0 ||
    requested.size !== requestedIds.length ||
    found.size !== orders.length ||
    orders.length !== requestedIds.length ||
    !allRequested ||
    !allPending ||
    !sameBean
  ) {
    throw new Error("同じ豆の受付済み注文を選択してください。");
  }

  return { beanId: orders[0].beanId, beanName: orders[0].bean.name };
}
