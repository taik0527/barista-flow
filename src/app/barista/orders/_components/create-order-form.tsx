"use client";

import { useState } from "react";

import { useCloseModal } from "@/app/_components/modal-button";
import { BeanImage } from "@/app/_components/bean-image";
import { primaryButtonBaseClassName } from "@/app/_components/button-styles";
import { originOptions, roastLevels } from "@/domain/bean/choices";
import { createOrder } from "../_actions/create-order";
import type { AvailableBean } from "./order-types";

/**
 * 豆を選択して注文を受け付けるフォームを表示する。
 */
export function CreateOrderForm({
  beans,
  sessions,
}: {
  beans: AvailableBean[];
  sessions: { id: string; time: string }[];
}) {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const close = useCloseModal();

  const [selectedId, setSelectedId] = useState("");

  const hasSelectedBean = beans.some((bean) => bean.id === selectedId);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await createOrder(formData);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          close();
        } catch {
          setError("注文を受け付けられませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
      className="mt-6 grid gap-4 [&_[role=alert]]:text-[#a4372b]"
    >
      {beans.length === 0 ? (
        <p>注文できる豆がありません。</p>
      ) : (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="sr-only">豆を選択</legend>
          <div className="grid max-h-[min(50dvh,400px)] gap-2 overflow-y-auto pr-1">
            {beans.map((bean) => (
              <label
                key={bean.id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e8ded2] bg-white p-4 transition-colors hover:bg-[#f8f2ea] has-checked:border-[#79523a] has-checked:bg-[#f8f2ea] has-checked:ring-1 has-checked:ring-[#79523a] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#c99b70]"
              >
                <input
                  type="radio"
                  name="beanId"
                  value={bean.id}
                  checked={selectedId === bean.id}
                  onChange={() => setSelectedId(bean.id)}
                  required
                  className="sr-only"
                />
                <BeanImage
                  path={bean.imagePath}
                  className="h-[64px] w-[76px]"
                />
                <span className="grid min-w-0 gap-1">
                  <strong className="text-base text-[#382319]">
                    {bean.name}
                  </strong>
                  <span className="text-xs text-[#806b5a]">
                    {bean.shopName}・
                    {bean.originCode && (
                      <>
                        {originOptions.find(
                          (option) => option.value === bean.originCode,
                        )?.label ?? bean.originCode}
                        ・
                      </>
                    )}
                    {roastLevels.find(
                      (level) => level.value === bean.roastLevel,
                    )?.label ?? bean.roastLevel}
                  </span>
                  {bean.description && (
                    <span className="text-sm whitespace-pre-wrap text-[#60422f]">
                      {bean.description}
                    </span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {sessions.length > 0 && (
        <label className="grid gap-2 text-sm font-medium">
          抽出予定
          <select
            name="sessionId"
            defaultValue=""
            className="min-h-11 rounded-lg border border-[#d8c7b6] bg-white p-3 text-base"
          >
            <option value="">回を指定しない</option>
            {sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.time}の回
              </option>
            ))}
          </select>
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button
        className={`${primaryButtonBaseClassName} relative flex w-full items-center justify-center px-[25px] py-[17px] transition-colors duration-200 hover:enabled:bg-[#79523a] disabled:cursor-default disabled:opacity-50`}
        disabled={pending || !hasSelectedBean}
      >
        {pending ? "追加中…" : "注文を追加"}
      </button>
    </form>
  );
}
