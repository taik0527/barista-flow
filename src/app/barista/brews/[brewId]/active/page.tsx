import { prisma } from "@/lib/prisma";

import { idSchema } from "@/schema/id";

import type { Metadata } from "next";

import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { requireBarista } from "@/lib/auth/require-barista";
import { getActiveBrew } from "@/usecase/brew/progress/get-active-brew";
import { BrewScreen } from "./_components/brew-screen";

export const metadata: Metadata = { title: "抽出" };

export const instant = false;

/**
 * 指定された抽出中のタイマーを表示する。
 */
export default async function ActiveBrewPage({
  params,
}: {
  params: Promise<{ brewId: string }>;
}) {
  await io();

  try {
    await requireBarista();
  } catch {
    redirect("/login");
  }

  const { brewId } = await params;
  const brewIdParsed = idSchema.safeParse(brewId);

  if (!brewIdParsed.success) {
    notFound();
  }

  const brew = await getActiveBrew(prisma, brewIdParsed.data);

  if (!brew) {
    notFound();
  }

  return <BrewScreen brew={{ ...brew, id: brew.id.toString() }} />;
}
