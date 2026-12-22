"use server";

import { cookies } from "next/headers";

import {
  createCustomerToken,
  customerCookieName,
  getCustomerToken,
} from "../_lib/customer-identity";

/**
 * 注文前にブラウザの識別情報を用意する。
 */
export async function ensureCustomerIdentity() {
  const existing = await getCustomerToken();

  if (existing) {
    return;
  }

  const token = createCustomerToken();

  const store = await cookies();

  store.set(customerCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 365 * 24 * 60 * 60,
  });
}
