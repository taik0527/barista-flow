/**
 * 選択された画像を送信用に縮小しJPEGに変換する。
 */
export async function prepareBeanImage(file: File) {
  if (file.size > 20_000_000) {
    throw new Error("画像は20MB以下のものを選んでください。");
  }

  const bitmap = await createImageBitmap(file);

  try {
    const canvas = document.createElement("canvas");

    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));

    canvas.width = Math.max(1, Math.round(bitmap.width * scale));

    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("画像を処理できませんでした。");
    }

    context.fillStyle = "#ffffff";

    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.8, 0.65, 0.5, 0.35]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );

      if (blob && blob.size <= 650_000) {
        return new File([blob], "bean.jpg", { type: "image/jpeg" });
      }
    }

    throw new Error(
      "画像を十分に小さくできませんでした。別の画像を選んでください。",
    );
  } finally {
    bitmap.close();
  }
}

/**
 * 画面を離れて戻っても使える画像プレビューを作る。
 */
export function createBeanImagePreview(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("画像を表示できませんでした。"));

        return;
      }

      resolve(reader.result);
    };

    reader.onerror = () => reject(new Error("画像を表示できませんでした。"));

    reader.readAsDataURL(file);
  });
}
