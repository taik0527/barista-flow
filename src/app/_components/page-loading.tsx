/**
 * 画面の読み込み中にスピナーを表示する。
 */
export function PageLoading() {
  return (
    <main
      className="grid min-h-[calc(100dvh-64px)] place-items-center max-[767px]:min-h-[calc(100dvh-56px)]"
      role="status"
    >
      <span className="sr-only">読み込み中</span>
      <span
        aria-hidden="true"
        className="size-9 rounded-full border-[3px] border-[#e8ded2] border-t-[#603d2a] motion-safe:animate-spin"
      />
    </main>
  );
}
