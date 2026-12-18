"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
} from "react";

import { secondaryButtonClassName } from "./button-styles";

/**
 * モーダル内から閉じる操作を共有する。
 */
const ModalCloseContext = createContext<(() => void) | null>(null);

/**
 * 親のモーダルを閉じる操作を取得する。
 */
export function useCloseModal() {
  const close = useContext(ModalCloseContext);

  if (!close) {
    throw new Error("モーダルの外では使用できません。");
  }

  return close;
}

/**
 * ボタンを押すと登録・変更用のモーダルを表示する。
 */
export function ModalButton({
  triggerLabel,
  triggerClassName = secondaryButtonClassName,
  title,
  children,
}: {
  triggerLabel: string;
  triggerClassName?: string;
  title: string;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  const [open, setOpen] = useState(false);

  const titleId = useId();

  const close = useCallback(() => {
    dialog.current?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        className={triggerClassName}
        aria-label={title}
        onClick={() => {
          setOpen(true);

          dialog.current?.showModal();
        }}
      >
        {triggerLabel}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] w-[min(480px,calc(100%_-_32px))] overflow-y-auto rounded-[15px] border border-[#e8ded2] bg-[#fdfbf7] p-6 text-[#382319] backdrop:bg-[rgb(40_25_16_/_55%)]"
        onClose={() => setOpen(false)}
      >
        <div className="flex items-center justify-between gap-3 [&_h2]:m-0 [&_h2]:text-[20px]">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            aria-label="閉じる"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-[#603d2a] hover:bg-[#f8f2ea] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]"
            onClick={close}
          >
            <svg
              aria-hidden="true"
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        {open && (
          <ModalCloseContext.Provider value={close}>
            {children}
          </ModalCloseContext.Provider>
        )}
      </dialog>
    </>
  );
}
