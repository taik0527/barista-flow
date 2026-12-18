/**
 * セカンダリボタンの共通スタイルを定義する。
 */
export const secondaryButtonClassName =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-[#d8c7b6] bg-[#fdfbf7] px-[14px] py-[10px] font-bold text-[#603d2a] no-underline hover:bg-[#f8f2ea] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]";

/**
 * 控えめなテキスト操作の共通スタイルを定義する。
 */
export const textActionClassName =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent px-3 text-sm font-medium text-[#765a48] no-underline hover:bg-[#efe5da] hover:text-[#382319] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]";

/**
 * メインボタンの共通となる色・形・フォーカス表示を定義する。
 */
export const primaryButtonBaseClassName =
  "cursor-pointer rounded-[9px] border-0 bg-[#603d2a] font-bold text-[#fffaf3] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]";

/**
 * 全幅のメインボタンの共通スタイルを定義する。
 */
export const primaryButtonClassName = `${primaryButtonBaseClassName} relative mt-[15px] flex w-full items-center justify-center px-[25px] py-[17px] transition-colors duration-200 hover:bg-[#79523a]`;

/**
 * 一覧画面の登録用リンクの共通スタイルを定義する。
 */
export const primaryLinkClassName =
  "inline-flex shrink-0 items-center justify-center rounded-lg bg-[#603d2a] px-4 py-[10px] font-bold text-[#fffaf3] no-underline hover:bg-[#79523a] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#c99b70]";
