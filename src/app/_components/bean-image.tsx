"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * 豆画像または画像未登録時の表示を出す。
 */
export function BeanImage({
  path,
  previewUrl,
  className = "",
}: {
  path?: string | null;
  previewUrl?: string | null;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const fallback = "/images/no-bean-image.svg";

  const src =
    previewUrl ??
    (path ? `/api/bean-images/${encodeURIComponent(path)}` : fallback);

  const displayed = failedSrc === src ? fallback : src;

  return (
    <span
      className={`relative block shrink-0 overflow-hidden rounded-lg bg-[#f1e8dc] ${className}`}
    >
      <Image
        src={displayed}
        alt=""
        fill
        unoptimized
        sizes="160px"
        className="object-cover"
        onError={() => setFailedSrc(src)}
      />
    </span>
  );
}
