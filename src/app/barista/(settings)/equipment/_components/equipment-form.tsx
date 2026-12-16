"use client";

import { useState } from "react";

import { primaryButtonBaseClassName } from "@/app/_components/button-styles";
import { useCloseModal } from "@/app/_components/modal-button";
import { saveEquipment } from "../_actions/save-equipment";
/**
 * 器具の名前・普段使い・使用状態を設定するフォームを表示する。
 */
export function EquipmentForm({
  kind,
  label,
  equipment,
  isDefault: initialDefault = false,
}: {
  kind: "grinder" | "dripper";
  label: string;
  equipment?: { id: string; name: string; isActive: boolean };
  isDefault?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const close = useCloseModal();

  const [name, setName] = useState(equipment?.name ?? "");

  const [isDefault, setIsDefault] = useState(initialDefault);

  const [isEnded, setIsEnded] = useState(equipment?.isActive === false);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        setError(null);

        setPending(true);

        try {
          const result = await saveEquipment(formData);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          close();
        } catch {
          setError("保存できませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
      className="my-[10px] flex flex-wrap items-center gap-2 [&_input:not([type=checkbox])]:min-w-[120px] [&_input:not([type=checkbox])]:flex-1 [&_input:not([type=checkbox])]:rounded-lg [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-[#d8c7b6] [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:p-[10px] [&_input:not([type=checkbox])]:text-[#382319]"
    >
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={equipment?.id ?? ""} />
      {equipment && (
        <input
          type="hidden"
          name="previousIsActive"
          value={String(equipment.isActive)}
        />
      )}
      <input
        name="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        aria-label={`${label}の名前`}
        maxLength={120}
        required
      />
      <label className="flex basis-full items-center gap-2">
        <input
          type="checkbox"
          name="isDefault"
          value="true"
          checked={isDefault}
          onChange={(event) => setIsDefault(event.target.checked)}
          disabled={isEnded}
        />
        普段使いにする
      </label>
      <label className="flex basis-full items-center gap-2">
        <input
          type="checkbox"
          name="isEnded"
          value="true"
          checked={isEnded}
          onChange={(event) => {
            const ended = event.target.checked;

            setIsEnded(ended);

            if (ended) {
              setIsDefault(false);
            }
          }}
        />
        使用終了にする
      </label>
      {error && (
        <p role="alert" className="basis-full text-[#a4372b]">
          {error}
        </p>
      )}
      <button
        type="submit"
        className={`${primaryButtonBaseClassName} mt-2 flex w-full items-center justify-center px-[25px] py-[17px] transition-colors duration-200 hover:enabled:bg-[#79523a] disabled:cursor-default disabled:opacity-50`}
        disabled={pending}
      >
        {pending ? "保存中…" : equipment ? "変更" : "追加"}
      </button>
    </form>
  );
}
