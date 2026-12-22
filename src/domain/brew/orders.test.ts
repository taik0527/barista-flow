import { describe, expect, it } from "vitest";

import { validateBrewOrders } from "./orders";

const first = {
  id: BigInt(1),
  beanId: BigInt(1),
  brewSessionId: null,
  type: "DRIP" as const,
  temperature: "HOT",
  status: "PENDING" as const,
  bean: { name: "豆A" },
};

const second = {
  id: BigInt(2),
  beanId: BigInt(1),
  brewSessionId: null,
  type: "DRIP" as const,
  temperature: "HOT",
  status: "PENDING" as const,
  bean: { name: "豆A" },
};

describe("抽出する注文", () => {
  it("同じ豆の受付済み注文をまとめられる", () => {
    expect(validateBrewOrders([BigInt(1), BigInt(2)], [second, first])).toEqual(
      {
        beanId: BigInt(1),
        beanName: "豆A",
      },
    );
  });

  it("注文が空・不足・重複・別の注文なら受け付けない", () => {
    expect(() => validateBrewOrders([], [])).toThrow();

    expect(() => validateBrewOrders([BigInt(1), BigInt(2)], [first])).toThrow();

    expect(() =>
      validateBrewOrders([BigInt(1), BigInt(1)], [first, first]),
    ).toThrow();

    expect(() => validateBrewOrders([BigInt(1)], [second])).toThrow();
  });

  it("別の豆や受付済みでない注文を含められない", () => {
    expect(() =>
      validateBrewOrders(
        [BigInt(1), BigInt(2)],
        [first, { ...second, beanId: BigInt(2) }],
      ),
    ).toThrow();

    expect(() =>
      validateBrewOrders(
        [BigInt(1), BigInt(2)],
        [first, { ...second, status: "CANCELLED" }],
      ),
    ).toThrow();
  });

  it("異なる回やドリップ以外の注文はまとめられない", () => {
    expect(() =>
      validateBrewOrders(
        [BigInt(1), BigInt(2)],
        [first, { ...second, brewSessionId: BigInt(3) }],
      ),
    ).toThrow();

    expect(() =>
      validateBrewOrders(
        [BigInt(1), BigInt(2)],
        [first, { ...second, type: "ESPRESSO" }],
      ),
    ).toThrow();

    expect(() =>
      validateBrewOrders(
        [BigInt(1), BigInt(2)],
        [first, { ...second, temperature: "ICE" }],
      ),
    ).toThrow();
  });
});
