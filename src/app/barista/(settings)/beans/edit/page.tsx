import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import type { Metadata } from "next";

import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";

import { requireBarista } from "@/lib/auth/require-barista";
import { getTokyoDate } from "@/domain/bean/roast-date";
import { BeanFormPage } from "../_components/bean-form-page";
import { getBean } from "@/usecase/bean/get-bean";

export const metadata: Metadata = { title: "豆を編集" };

/**
 * 指定された豆の編集画面を表示する。
 */
export default async function EditBeanPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const { id } = await searchParams;

  const beanIdParsed = idSchema.safeParse(id);

  if (!beanIdParsed.success) {
    notFound();
  }

  const bean = await getBean(prisma, beanIdParsed.data);

  if (!bean) {
    notFound();
  }

  const today = getTokyoDate(new Date());

  return (
    <BeanFormPage
      today={today}
      bean={{
        ...bean,
        id: bean.id.toString(),
        roastDate: bean.roastDate?.toISOString().slice(0, 10) ?? "",
      }}
    />
  );
}
