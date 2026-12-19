"use client";

import { useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { primaryButtonClassName } from "@/app/_components/button-styles";

import { BeanImage } from "@/app/barista/_components/bean-image";

import {
  originOptions,
  processingMethodOptions,
  roastLevels,
  varietyOptions,
} from "@/domain/bean/choices";
import { saveBean } from "../_actions/save-bean";
import { createBeanImagePreview, prepareBeanImage } from "./prepare-bean-image";

export type BeanFormBean = {
  id: string;
  name: string;
  shopName: string;
  roastLevel: (typeof roastLevels)[number]["value"];
  roastDate: string;
  description: string;
  imagePath: string | null;
  isSoldOut: boolean;
  farmName: string | null;
  originCode: string | null;
  processingMethodCode: string | null;
  varietyCodes: string[];
};

/**
 * 豆の登録・編集フォームを表示する。
 */
export function BeanForm({
  bean,
  today,
}: {
  bean?: BeanFormBean;
  today: string;
}) {
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const router = useRouter();

  const [name, setName] = useState(bean?.name ?? "");

  const [shopName, setShopName] = useState(bean?.shopName ?? "");

  const [origin, setOrigin] = useState(bean?.originCode ?? "");

  const [farm, setFarm] = useState(bean?.farmName ?? "");

  const [roast, setRoast] = useState(bean?.roastLevel ?? "MEDIUM");

  const [processing, setProcessing] = useState(
    bean?.processingMethodCode ?? "",
  );

  const [varieties, setVarieties] = useState(bean?.varietyCodes ?? []);

  const [description, setDescription] = useState(bean?.description ?? "");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [removeImage, setRemoveImage] = useState(false);

  const [imageError, setImageError] = useState("");

  const [processingImage, setProcessingImage] = useState(false);

  const imageInput = useRef<HTMLInputElement>(null);

  const selectionVersion = useRef(0);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();

        if (processingImage || pending) {
          return;
        }

        const form = event.currentTarget;

        const formData = new FormData(form);

        setError(null);

        setPending(true);

        try {
          const result = await saveBean(formData);

          if (result.status === "error") {
            setError(result.message);

            return;
          }

          if (!bean) {
            form.reset();

            setName("");

            setShopName("");

            setOrigin("");

            setFarm("");

            setRoast("MEDIUM");

            setProcessing("");

            setVarieties([]);

            setDescription("");

            setPreviewUrl(null);

            setRemoveImage(false);

            setImageError("");
          }

          router.push("/barista/beans");
        } catch {
          setError("保存できませんでした。もう一度お試しください。");
        } finally {
          setPending(false);
        }
      }}
      className="mt-5 grid gap-4 [&_input:not([type=checkbox])]:w-full [&_input:not([type=checkbox])]:rounded-lg [&_input:not([type=checkbox])]:border [&_input:not([type=checkbox])]:border-[#d8c7b6] [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:p-[10px] [&_input:not([type=checkbox])]:text-[#382319] [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-[#d8c7b6] [&_select]:bg-white [&_select]:p-[10px] [&_select]:text-[#382319] [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-[#d8c7b6] [&_textarea]:bg-white [&_textarea]:p-[10px] [&_textarea]:text-[#382319] [&>label:not(:has(input[type=checkbox]))]:grid [&>label:not(:has(input[type=checkbox]))]:gap-[7px] [&>label:not(:has(input[type=checkbox]))]:font-semibold [&_fieldset]:m-0 [&_fieldset]:min-w-0 [&_fieldset]:rounded-lg [&_fieldset]:border [&_fieldset]:border-[#e8ded2] [&_fieldset]:p-3 [&_legend]:px-1 [&_legend]:font-semibold"
    >
      <input type="hidden" name="id" value={bean?.id ?? ""} />
      <input type="hidden" name="removeImage" value={String(removeImage)} />
      <label>
        豆の名前
        <input
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={120}
        />
      </label>
      <label>
        店舗名
        <input
          name="shopName"
          value={shopName}
          onChange={(event) => setShopName(event.target.value)}
          required
          maxLength={120}
        />
      </label>
      <label>
        原産国
        <select
          name="origin"
          value={origin}
          onChange={(event) => setOrigin(event.target.value)}
        >
          <option value="">指定なし</option>
          {originOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        農園
        <input
          name="farm"
          value={farm}
          onChange={(event) => setFarm(event.target.value)}
          maxLength={120}
        />
      </label>
      <label>
        焙煎度
        <select
          name="roastLevel"
          value={roast}
          onChange={(event) => setRoast(event.target.value as typeof roast)}
        >
          {roastLevels.map((level) => (
            <option key={level.value} value={level.value}>
              {level.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        焙煎日
        <input
          type="date"
          name="roastDate"
          defaultValue={bean?.roastDate ?? ""}
          max={today}
        />
      </label>
      <label>
        精製方法
        <select
          name="processingMethod"
          value={processing}
          onChange={(event) => setProcessing(event.target.value)}
        >
          <option value="">指定なし</option>
          {processingMethodOptions.map((method) => (
            <option key={method.value} value={method.value}>
              {method.label}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>品種</legend>
        <div className="grid max-h-[210px] grid-cols-[repeat(auto-fit,minmax(135px,1fr))] gap-[10px] overflow-y-auto [&_label]:flex [&_label]:items-center [&_label]:gap-[6px]">
          {varietyOptions.map((variety) => (
            <label key={variety.value}>
              <input
                type="checkbox"
                name="varieties"
                value={variety.value}
                checked={varieties.includes(variety.value)}
                onChange={(event) =>
                  setVarieties(
                    event.target.checked
                      ? [...varieties, variety.value]
                      : varieties.filter((code) => code !== variety.value),
                  )
                }
              />
              {variety.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        味の説明
        <textarea
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
          maxLength={2000}
        />
      </label>
      <div className="grid gap-3">
        <span className="font-semibold">豆の画像</span>
        <BeanImage
          path={removeImage ? null : bean?.imagePath}
          previewUrl={previewUrl}
          className="h-[150px] w-[200px]"
        />
        <label className="grid gap-2">
          <span className="sr-only">豆の画像を選択</span>
          <input
            ref={imageInput}
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            onChange={async (event) => {
              const input = event.currentTarget;

              const file = input.files?.[0];

              const version = ++selectionVersion.current;

              setImageError("");

              if (!file) {
                setPreviewUrl(null);

                setProcessingImage(false);

                return;
              }

              setProcessingImage(true);

              try {
                const prepared = await prepareBeanImage(file);

                const preview = await createBeanImagePreview(prepared);

                if (selectionVersion.current !== version) {
                  return;
                }

                const transfer = new DataTransfer();

                transfer.items.add(prepared);

                input.files = transfer.files;

                setPreviewUrl(preview);

                setRemoveImage(false);
              } catch {
                if (selectionVersion.current !== version) {
                  return;
                }

                input.value = "";

                setPreviewUrl(null);

                setImageError(
                  "画像を処理できませんでした。JPEG・PNG・WebPの画像を選んでください。",
                );
              } finally {
                if (selectionVersion.current === version) {
                  setProcessingImage(false);
                }
              }
            }}
          />
        </label>
        {(previewUrl || (bean?.imagePath && !removeImage)) && (
          <button
            type="button"
            className="w-fit text-sm text-[#60422f] underline"
            onClick={() => {
              selectionVersion.current += 1;

              if (imageInput.current) {
                imageInput.current.value = "";
              }

              setPreviewUrl(null);

              setRemoveImage(true);

              setImageError("");

              setProcessingImage(false);
            }}
          >
            画像を削除
          </button>
        )}
        {processingImage && (
          <p role="status" className="m-0 text-sm">
            画像を準備中…
          </p>
        )}
        {imageError && (
          <p role="alert" className="m-0 text-[#a4372b]">
            {imageError}
          </p>
        )}
      </div>
      {bean && (
        <label className="flex items-center gap-2 font-semibold">
          <input
            type="checkbox"
            name="isSoldOut"
            value="true"
            defaultChecked={bean.isSoldOut}
          />
          売り切れ
        </label>
      )}
      {error && (
        <p role="alert" className="text-[#a4372b]">
          {error}
        </p>
      )}
      <button
        className={primaryButtonClassName}
        disabled={pending || processingImage}
      >
        {pending ? "保存中…" : "保存"}
      </button>
    </form>
  );
}
