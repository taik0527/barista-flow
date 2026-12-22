"use client";

import { useEffect, useState } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  primaryButtonClassName,
  textActionClassName,
} from "@/app/_components/button-styles";
import { BeanImage } from "@/app/_components/bean-image";
import { AppHeader } from "@/app/_components/app-header";
import { createOrder } from "../../_actions/create-order";
import { ensureCustomerIdentity } from "../../_actions/ensure-customer-identity";

/**
 * 抽出の回と豆を選んで注文する。
 */
export function CustomerOrderForm({
  nickname,
  sessions,
  beans,
}: {
  nickname: string | null;
  sessions: { id: string; time: string }[];
  beans: {
    id: string;
    name: string;
    shopName: string;
    description: string;
    hasImage: boolean;
    origin: string | null;
    roast: string;
  }[];
}) {
  const [sessionId, setSessionId] = useState("");

  const [beanId, setBeanId] = useState("");

  const [identityReady, setIdentityReady] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState(false);

  const router = useRouter();

  const selectedSessionId = sessions.length === 1 ? sessions[0].id : sessionId;

  const sessionSelected = sessions.some(
    (session) => session.id === selectedSessionId,
  );

  const beanSelected = beans.some((bean) => bean.id === beanId);

  useEffect(() => {
    let mounted = true;

    const locks = navigator.locks;

    const identity = locks
      ? locks.request("barista-customer-identity", () =>
          ensureCustomerIdentity(),
        )
      : ensureCustomerIdentity();

    identity
      .then(() => {
        if (mounted) {
          setIdentityReady(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setError("注文画面を準備できませんでした。再読み込みしてください。");
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <AppHeader href="/order">
        {nickname && (
          <Link className={textActionClassName} href="/order/history">
            注文履歴
          </Link>
        )}
      </AppHeader>
      <main className="mx-auto w-full max-w-[760px] px-6 py-10 text-[#382319] max-[520px]:px-4">
        <form
          onSubmit={async (event) => {
            event.preventDefault();

            const form = new FormData(event.currentTarget);

            setError(null);

            setPending(true);

            try {
              const result = await createOrder(form);

              if (result.status === "error") {
                setError(result.message);

                return;
              }

              if (result.status === "already-ordered") {
                router.push("/order/history");

                return;
              }

              router.push("/order/history");

              router.refresh();
            } catch {
              setError("注文できませんでした。もう一度お試しください。");
            } finally {
              setPending(false);
            }
          }}
        >
          <h1 className="mb-5 text-2xl font-semibold">コーヒーを注文</h1>
          {sessions.length === 0 ? (
            <p className="text-[#806b5a]">注文できる枠はありません。</p>
          ) : (
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-3 font-semibold">抽出の枠を選ぶ</legend>
              <div className="flex flex-wrap gap-2">
                {sessions.map((session) => (
                  <label
                    key={session.id}
                    className="cursor-pointer rounded-lg border border-[#d8c7b6] px-5 py-3 has-[:checked]:border-[#603d2a] has-[:checked]:bg-[#ede2d7]"
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="sessionId"
                      value={session.id}
                      checked={selectedSessionId === session.id}
                      onChange={() => setSessionId(session.id)}
                      required
                    />
                    {session.time} の回
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {sessionSelected && (
            <fieldset className="mt-8 border-0 p-0">
              <legend className="mb-3 font-semibold">豆を選ぶ</legend>
              {beans.length === 0 ? (
                <p className="text-[#806b5a]">注文できる豆はありません。</p>
              ) : (
                <div className="grid gap-2">
                  {beans.map((bean) => (
                    <label
                      key={bean.id}
                      className="flex cursor-pointer gap-4 rounded-xl border border-[#e8ded2] bg-[#fdfbf7] p-4 has-[:checked]:border-[#603d2a] has-[:checked]:bg-[#ede2d7]"
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="beanId"
                        value={bean.id}
                        checked={beanId === bean.id}
                        onChange={() => setBeanId(bean.id)}
                        required
                      />
                      <BeanImage
                        previewUrl={
                          bean.hasImage ? `/order/images/${bean.id}` : undefined
                        }
                        className="h-[72px] w-[80px]"
                      />
                      <span className="min-w-0">
                        <span className="block text-lg font-semibold">
                          {bean.name}
                        </span>
                        <span className="mt-1 block text-sm text-[#806b5a]">
                          {[bean.shopName, bean.origin, bean.roast]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        {bean.description && (
                          <span className="mt-2 block text-sm">
                            {bean.description}
                          </span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
          )}
          {sessionSelected && beanSelected && !nickname && (
            <label className="mt-8 grid gap-2 font-semibold">
              ニックネーム
              <input
                className="min-h-11 rounded-lg border border-[#d8c7b6] bg-white p-3 font-normal"
                name="nickname"
                maxLength={30}
                required
              />
            </label>
          )}
          {sessionSelected && beanSelected && (
            <button
              type="submit"
              className={primaryButtonClassName}
              disabled={pending || !identityReady}
            >
              {pending ? "注文中…" : "注文する"}
            </button>
          )}
        </form>
        {error && (
          <p role="alert" className="mt-4 text-[#a4372b]">
            {error}
          </p>
        )}
      </main>
    </>
  );
}
