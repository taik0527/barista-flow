import { expect, test, type Page } from "@playwright/test";

import { prepareBrewTimeline, prepareDatabase } from "./support/database";

const email = process.env.E2E_EMAIL;

const password = process.env.E2E_PASSWORD;

if (!email || !password) {
  throw new Error("テスト用の認証情報がありません。");
}

/**
 * 未ログインからバリスタとしてログインする。
 */
async function login(page: Page) {
  await page.goto("/barista/orders");

  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel("メールアドレス").fill(email!);

  await page.getByLabel("パスワード").fill(password!);

  await page.getByRole("button", { name: "ログイン" }).click();

  await expect(page).toHaveURL(/\/barista\/orders$/);

  await expect(page).toHaveTitle("注文一覧 | Barista Flow");

  await expect(
    page.getByRole("heading", { name: "注文一覧", exact: true }),
  ).toBeVisible();
}

/**
 * メニューから指定したバリスタ画面に移動する。
 */
async function navigate(page: Page, label: string) {
  await page.getByRole("button", { name: "メニューを開く" }).click();

  const navigation = page.getByRole("navigation", { name: "メインメニュー" });

  await navigation.getByRole("link", { name: label, exact: true }).click();

  await expect(navigation).not.toBeVisible();
}

/**
 * テスト用の豆を選択して注文を1件追加する。
 */
async function addOrder(page: Page) {
  await page.getByRole("button", { name: "注文を追加" }).click();

  const dialog = page.getByRole("dialog", { name: "注文を追加" });

  await dialog.getByText("テストブレンド", { exact: true }).click();

  await expect(
    dialog.getByRole("radio", { name: /テストブレンド/ }),
  ).toBeChecked();

  await dialog.getByRole("button", { name: "注文を追加" }).click();

  await expect(dialog).not.toBeVisible();

  await expect(
    page.getByRole("checkbox", { name: /テストブレンド/ }).first(),
  ).toBeVisible();
}

test.beforeEach(async () => {
  await prepareDatabase();
});

test("当日の抽出予定を追加・変更・中止する", async ({ page }) => {
  await login(page);

  await navigate(page, "抽出予定");

  await page.getByRole("link", { name: "追加" }).click();

  const options = page.getByLabel("時刻").locator("option");

  await expect(options).toHaveCount(20);

  await expect(options.nth(1)).toHaveAttribute("value", "10:00");

  await expect(options.last()).toHaveAttribute("value", "19:00");

  await page.getByLabel("時刻").selectOption("15:00");

  await page.getByRole("button", { name: "設定する" }).click();

  await expect(page).toHaveURL(/\/barista\/sessions$/);

  await expect(
    page.getByRole("listitem").getByText("15:00", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "予定を変更" }).click();

  const edit = page.getByRole("dialog", { name: "予定を変更" });

  await edit.getByLabel("時刻").selectOption("16:00");

  await edit.getByRole("button", { name: "変更", exact: true }).click();

  await expect(edit).not.toBeVisible();

  await expect(
    page.getByRole("listitem").getByText("16:00", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "予定を中止" }).click();

  const cancel = page.getByRole("dialog", { name: "予定を中止" });

  await expect(cancel.getByText(/受付済みの注文0件/)).toBeVisible();

  await cancel.getByRole("button", { name: "中止する" }).click();

  await expect(cancel).not.toBeVisible();

  await expect(page.getByText("中止", { exact: true })).toBeVisible();
});

test("注文から抽出を完成し、おすすめと履歴を確認する", async ({ page }) => {
  await login(page);

  await expect(page.getByRole("button", { name: "注文を追加" })).toHaveText(
    "追加",
  );

  await addOrder(page);

  const startBrew = page.getByRole("button", { name: "抽出する", exact: true });

  await expect(startBrew).toBeDisabled();

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await expect(startBrew).toBeEnabled();

  await page.locator('input[name="grind"]').fill("6.5");

  await page.locator('input[name="temperature"]').fill("90");

  await startBrew.click();

  await expect(page).toHaveURL(/\/barista\/brews\/\d+\/active$/);

  await expect(page.getByRole("button", { name: "スタート" })).toBeVisible();

  await page.reload();

  await expect(page.getByRole("button", { name: "スタート" })).toBeVisible();

  await page.getByRole("button", { name: "スタート" }).click();

  await expect(
    page
      .getByRole("region", { name: "抽出の進行" })
      .getByText("落ち切り", { exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "完成", exact: true }).click();

  await expect(page.getByRole("heading", { name: "抽出完了" })).toBeVisible();

  await expect(
    page.getByRole("button", { name: "メニューを開く" }),
  ).toHaveCount(0);

  await page.getByLabel("メモ").fill("甘みがあっておいしい");

  await page
    .getByRole("checkbox", { name: "この豆のおすすめレシピに登録する" })
    .check();

  await page.getByRole("button", { name: "保存して注文一覧に戻る" }).click();

  await expect(page).toHaveURL(/\/barista\/orders$/);

  await expect(page.getByText("受付済みの注文はありません。")).toBeVisible();

  await navigate(page, "注文履歴");

  await expect(page.getByRole("heading", { name: "注文履歴" })).toBeVisible();

  await expect(page.getByText("完成", { exact: false })).toBeVisible();

  await navigate(page, "抽出履歴");

  await expect(page.getByRole("heading", { name: "抽出履歴" })).toBeVisible();

  await expect(page.getByText(/焙煎から\d+日/)).toHaveCount(0);

  await page.getByRole("link", { name: /テストブレンド/ }).click();

  await expect(page.getByText("甘みがあっておいしい")).toBeVisible();

  await expect(page.getByText("焙煎日", { exact: true })).toHaveCount(0);

  await navigate(page, "注文一覧");

  await addOrder(page);

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await expect(page.locator('input[name="grind"]')).toHaveValue("6.5");

  await expect(page.locator('input[name="temperature"]')).toHaveValue("90");

  await expect(
    page.getByText("おすすめ", { exact: true }).first(),
  ).toBeVisible();
});

test("注文をキャンセルし、注文履歴で確認する", async ({ page }) => {
  await login(page);

  await addOrder(page);

  const menu = page.getByRole("button", { name: /注文 \d+ の操作/ });

  await expect(
    page.getByRole("button", { name: /注文 \d+ をキャンセル/ }),
  ).toHaveCount(0);

  await menu.focus();

  await page.keyboard.press("Enter");

  await expect(menu).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("Escape");

  await expect(menu).toBeFocused();

  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await menu.click();

  await page.getByRole("button", { name: /注文 \d+ をキャンセル/ }).click();

  await expect(page.getByText("受付済みの注文はありません。")).toBeVisible();

  await navigate(page, "注文履歴");

  const history = page.getByRole("region", { name: "注文履歴" });

  await expect(history.getByText("キャンセル", { exact: false })).toBeVisible();

  await expect(history.getByText(/テストブレンド/)).toBeVisible();
});

test("抽出中に注文一覧へ移動し、同じ抽出へ戻れる", async ({ page }) => {
  await prepareBrewTimeline(100);

  await login(page);

  await addOrder(page);

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await page.getByRole("button", { name: "抽出する", exact: true }).click();

  await page.getByRole("button", { name: "スタート" }).click();

  await expect(page.getByLabel(/^経過時間/)).toBeVisible();

  const activeUrl = page.url();

  await page.getByRole("link", { name: "← 注文一覧へ" }).click();

  await expect(page).toHaveURL(/\/barista\/orders$/);

  await page.getByRole("link", { name: "抽出に戻る" }).click();

  await expect(page).toHaveURL(activeUrl);

  await expect(page.getByLabel(/^経過時間/)).toBeVisible();

  await expect(page.getByRole("button", { name: "スタート" })).toHaveCount(0);
});
