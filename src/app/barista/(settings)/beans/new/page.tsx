import type { Metadata } from "next";

import { io } from "next/cache";
import { redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { getTokyoDate } from "@/domain/bean/roast-date";
import { BeanFormPage } from "../_components/bean-form-page";

export const metadata: Metadata = { title: "豆を登録" };

/**
 * 豆の登録画面を表示する。
 */
export default async function NewBeanPage() {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const today = getTokyoDate(new Date());

  return <BeanFormPage today={today} />;
}
