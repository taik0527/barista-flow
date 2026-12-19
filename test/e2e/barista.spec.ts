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

test("共通メニューから豆・レシピ・器具へ移動できる", async ({ page }) => {
  await login(page);

  await navigate(page, "豆");

  await expect(page.getByRole("heading", { name: "豆の管理" })).toBeVisible();

  await navigate(page, "レシピ");

  await expect(
    page.getByRole("heading", { name: "レシピの管理" }),
  ).toBeVisible();

  await navigate(page, "器具");

  await expect(page.getByRole("heading", { name: "器具の管理" })).toBeVisible();

  await navigate(page, "豆");

  await expect(page.getByRole("heading", { name: "豆の管理" })).toBeVisible();

  await navigate(page, "注文一覧");

  await expect(
    page.getByRole("heading", { name: "注文一覧", exact: true }),
  ).toBeVisible();
});

test("共通メニューをEscapeキーと外側の操作で閉じられる", async ({ page }) => {
  await login(page);

  const openMenu = page.getByRole("button", { name: "メニューを開く" });

  await openMenu.click();

  const closeMenu = page.getByRole("button", { name: "メニューを閉じる" });

  await expect(closeMenu).toHaveAttribute("aria-expanded", "true");

  await page.keyboard.press("Escape");

  await expect(openMenu).toBeFocused();

  await expect(openMenu).toHaveAttribute("aria-expanded", "false");

  await openMenu.click();

  await page.getByRole("heading", { name: "注文一覧", exact: true }).click();

  await expect(openMenu).toHaveAttribute("aria-expanded", "false");
});

test("豆をキーボードで選べて、注文と器具のモーダルを閉じられる", async ({
  page,
}) => {
  await login(page);

  await page.getByRole("button", { name: "注文を追加" }).click();

  const orderDialog = page.getByRole("dialog", { name: "注文を追加" });

  const bean = orderDialog.getByRole("radio", { name: /テストブレンド/ });

  await bean.focus();

  await bean.press("Space");

  await expect(bean).toBeChecked();

  await expect(
    orderDialog.getByRole("button", { name: "注文を追加" }),
  ).toBeEnabled();

  await orderDialog.getByRole("button", { name: "閉じる" }).click();

  await expect(orderDialog).not.toBeVisible();

  await page.goto("/barista/equipment");

  await page.getByRole("button", { name: "グラインダーを追加" }).click();

  const equipmentDialog = page.getByRole("dialog", {
    name: "グラインダーを追加",
  });

  await equipmentDialog.getByRole("button", { name: "閉じる" }).click();

  await expect(equipmentDialog).not.toBeVisible();
});

test("注文数に応じて抽出杯数と分量が決まる", async ({ page }) => {
  await login(page);

  await addOrder(page);

  await addOrder(page);

  const orders = page.getByRole("checkbox", { name: /テストブレンド/ });

  const amounts = page.getByRole("region", { name: "今回の抽出量" });

  await expect(page.locator("time").first()).toHaveText(/^\d{2}:\d{2}$/);

  await expect(amounts).toHaveText(/杯数\s*—\s*豆\s*—\s*お湯\s*—/);

  await orders.first().check();

  await expect(amounts).toContainText("1 杯");

  await expect(amounts).toContainText("14.0 g");

  await expect(amounts).toContainText("224.0 g");

  await orders.nth(1).check();

  await expect(amounts).toContainText("2 杯");

  await expect(amounts).toContainText("28.0 g");

  await expect(amounts).toContainText("448.0 g");

  await orders.first().uncheck();

  await expect(amounts).toContainText("1 杯");

  await orders.nth(1).uncheck();

  await expect(amounts).toHaveText(/杯数\s*—\s*豆\s*—\s*お湯\s*—/);

  await orders.first().check();

  await orders.nth(1).check();

  await expect(page.getByText("各投の注湯量")).toHaveCount(0);

  await expect(page.locator('input[name="servings"]')).toHaveCount(0);

  await page.getByRole("button", { name: "抽出する", exact: true }).click();

  await expect(page).toHaveURL(/\/barista\/brews\/\d+\/active$/);

  await expect(
    page.getByRole("button", { name: "メニューを開く" }),
  ).toHaveCount(0);

  await expect(page.getByText(/448\s*g\s*まで注ぐ/)).toBeVisible();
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

test("レシピの分量と初期条件を編集する", async ({ page }) => {
  await login(page);

  await page.goto("/barista/recipes");

  await page.getByRole("link", { name: "テストレシピを編集" }).click();

  await expect(page.locator('input[name="coffeeGrams"]')).toHaveValue("14");

  await expect(page.locator('input[name="defaultGrindSetting"]')).toHaveValue(
    "5.5",
  );

  await expect(
    page.locator('input[name="defaultWaterTemperature"]'),
  ).toHaveValue("92");

  await expect(page.locator('input[name="pourWaterGrams"]')).toHaveValue("224");

  const instruction = page.getByLabel("注ぎ方", { exact: true });

  await expect(instruction).toHaveAttribute("maxlength", "50");

  await page.locator('input[name="coffeeGrams"]').fill("14.5");

  await page.locator('input[name="defaultGrindSetting"]').fill("6.5");

  await page.locator('input[name="defaultWaterTemperature"]').fill("91.5");

  await page.locator('input[name="pourWaterGrams"]').fill("225.5");

  await instruction.fill("中心に、ゆっくり");

  await page.getByRole("button", { name: "保存", exact: true }).click();

  await expect(page).toHaveURL(/\/barista\/recipes$/);

  await page.getByRole("link", { name: "テストレシピを編集" }).click();

  await expect(page.locator('input[name="coffeeGrams"]')).toHaveValue("14.5");

  await expect(page.locator('input[name="defaultGrindSetting"]')).toHaveValue(
    "6.5",
  );

  await expect(
    page.locator('input[name="defaultWaterTemperature"]'),
  ).toHaveValue("91.5");

  await expect(page.locator('input[name="pourWaterGrams"]')).toHaveValue(
    "225.5",
  );

  await expect(page.getByLabel("注ぎ方", { exact: true })).toHaveValue(
    "中心に、ゆっくり",
  );
});

test("豆の編集画面を開く", async ({ page }) => {
  await login(page);

  await page.goto("/barista/beans");

  await page.getByRole("link", { name: "テストブレンドを編集" }).click();

  await expect(page.getByRole("heading", { name: "豆を編集" })).toBeVisible();

  await expect(page.locator('input[name="name"]')).toHaveValue(
    "テストブレンド",
  );
});

test("焙煎日を登録し、袋を変更しても抽出履歴に当時の日付と経過日数が残る", async ({
  page,
}) => {
  await login(page);

  await page.goto("/barista/beans");

  await page.getByRole("link", { name: "テストブレンドを編集" }).click();

  const roastDate = page.getByLabel("焙煎日");

  await expect(roastDate).toHaveValue("");

  await roastDate.fill("2024-02-29");

  await page.getByRole("button", { name: "保存", exact: true }).click();

  await expect(page).toHaveURL(/\/barista\/beans$/);

  await expect(page.getByText("焙煎日：2024/02/29")).toBeVisible();

  await page.goto("/barista/orders");

  await addOrder(page);

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await page.getByRole("button", { name: "抽出する", exact: true }).click();

  await page.getByRole("button", { name: "スタート" }).click();

  await page.getByRole("button", { name: "完成", exact: true }).click();

  await page.getByRole("button", { name: "保存して注文一覧に戻る" }).click();

  await page.goto("/barista/beans");

  await page.getByRole("link", { name: "テストブレンドを編集" }).click();

  await expect(roastDate).toHaveValue("2024-02-29");

  await roastDate.fill("");

  await page.getByRole("button", { name: "保存", exact: true }).click();

  await expect(page.getByText("焙煎日：2024/02/29")).toHaveCount(0);

  await page.goto("/barista/brews");

  const age = page.getByText(/焙煎から\d+日/);

  const ageText = await age.textContent();

  expect(ageText).toMatch(/焙煎から\d+日/);

  await page.getByRole("link", { name: /テストブレンド/ }).click();

  await expect(page.getByText(/2024\/02\/29（焙煎から\d+日）/)).toBeVisible();
});

test("PCの抽出画面が各段階で一画面に収まる", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "pc", "PC画面の表示を確認するため");

  await page.setViewportSize({ width: 1280, height: 720 });

  await prepareBrewTimeline(100);

  await login(page);

  await addOrder(page);

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await page.getByRole("button", { name: "抽出する", exact: true }).click();

  await expect(page.getByRole("button", { name: "スタート" })).toBeVisible();

  const timeline = page.getByRole("region", { name: "注湯の手順" });

  const initialTimeline = await timeline.boundingBox();

  const expectScreenFits = async () => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );

    const currentTimeline = await timeline.boundingBox();

    expect(overflow).toBeLessThanOrEqual(0);

    expect(currentTimeline?.y).toBe(initialTimeline?.y);
  };

  await expectScreenFits();

  await page.clock.install();

  await page.getByRole("button", { name: "スタート" }).click();

  await expectScreenFits();

  await page.clock.fastForward(20_000);

  await expect(
    page.getByRole("complementary", { name: "次の注湯" }),
  ).toBeVisible();

  await expectScreenFits();

  await page.clock.fastForward(81_000);

  await expect(
    page.getByRole("button", { name: "完成", exact: true }),
  ).toBeVisible();

  await expectScreenFits();
});

test("抽出の進行と画面の再表示を確認する", async ({ page }, testInfo) => {
  await prepareBrewTimeline(100);

  await login(page);

  await addOrder(page);

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await page.getByRole("button", { name: "抽出する", exact: true }).click();

  await expect(page.getByRole("button", { name: "スタート" })).toBeVisible();

  const guidance = page.getByRole("region", { name: "抽出の進行" });

  const timeline = page.locator('section[aria-label="注湯の手順"]');

  const initialTimeline = await timeline.boundingBox();

  await expect(guidance.getByText("1投目", { exact: true })).toBeVisible();

  await expect(guidance.getByText("蒸らす")).toBeVisible();

  await expect(guidance.getByText(/50\.1\s*g\s*まで注ぐ/)).toBeVisible();

  await expect(page.getByRole("region", { name: "抽出条件" })).toHaveCount(0);

  await expect(page.getByLabel(/^経過時間/)).toHaveCount(0);

  await page.clock.install();

  await page.getByRole("button", { name: "スタート" }).click();

  await expect(page.getByRole("region", { name: "抽出条件" })).toHaveCount(0);

  await expect(guidance.getByText("1投目", { exact: true })).toBeVisible();

  await expect(page.getByText("蒸らす")).toBeVisible();

  await expect(page.getByText(/50\.1\s*g\s*まで注ぐ/)).toBeVisible();

  await page.clock.fastForward(20_000);

  const preview = page.getByRole("complementary", { name: "次の注湯" });

  await expect(page.getByText("蒸らす")).toBeVisible();

  await expect(preview.getByText("優しく円を描く")).toBeVisible();

  await expect(preview.getByText("150 g まで注ぐ")).toBeVisible();

  if (initialTimeline) {
    const previewTimeline = await timeline.boundingBox();

    expect(previewTimeline?.y).toBe(initialTimeline.y);
  }

  await expect(preview).not.toContainText(/\d+秒/);

  await page.reload();

  await expect(preview.getByText("優しく円を描く")).toBeVisible();

  await expect(preview).not.toContainText(/\d+秒/);

  await page.clock.fastForward(8_000);

  await expect(preview).toContainText(/[1-5]秒/);

  await page.clock.fastForward(6_000);

  await expect(preview).toHaveCount(0);

  await page.clock.fastForward(6_000);

  await expect(page.getByText("優しく円を描く")).toBeVisible();

  await expect(page.getByText(/150\s*g\s*まで注ぐ/)).toBeVisible();

  if (testInfo.project.name === "pc") {
    await expect(timeline).toBeVisible();

    await expect(timeline.getByText("150 g")).toBeVisible();

    await expect(timeline.getByText("224 g")).toBeVisible();

    await expect(
      page.getByRole("progressbar", { name: "レシピ上の経過" }),
    ).not.toHaveAttribute("aria-valuenow", "0");
  } else {
    await expect(timeline).toBeHidden();
  }

  await page.reload();

  await expect(page.getByText("優しく円を描く")).toBeVisible();

  await expect(page.getByText(/150\s*g\s*まで注ぐ/)).toBeVisible();

  await expect(page.getByRole("button", { name: "スタート" })).toHaveCount(0);

  await page.clock.fastForward(25_000);

  await expect(page.getByText(/224\s*g\s*まで注ぐ/)).toBeVisible();

  if (initialTimeline) {
    const finalPourTimeline = await timeline.boundingBox();

    expect(finalPourTimeline?.y).toBe(initialTimeline.y);
  }

  await page.clock.fastForward(40_000);

  await expect(
    page
      .getByRole("region", { name: "抽出の進行" })
      .getByText("落ち切り", { exact: true }),
  ).toBeVisible();

  if (initialTimeline) {
    const drawdownTimeline = await timeline.boundingBox();

    expect(drawdownTimeline?.y).toBe(initialTimeline.y);
  }

  await page.reload();

  await expect(
    page
      .getByRole("region", { name: "抽出の進行" })
      .getByText("落ち切り", { exact: true }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "完成", exact: true }),
  ).toBeVisible();
});

test("落ち切り目安の時刻まで最後の注湯を表示する", async ({ page }) => {
  await prepareBrewTimeline(75);

  await login(page);

  await addOrder(page);

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await page.getByRole("button", { name: "抽出する", exact: true }).click();

  await page.clock.install();

  await page.getByRole("button", { name: "スタート" }).click();

  await page.clock.fastForward(65_000);

  await expect(page.getByText(/224\s*g\s*まで注ぐ/)).toBeVisible();

  await expect(page.getByRole("button", { name: "注ぎ終えた" })).toHaveCount(0);

  await expect(
    page.getByRole("button", { name: "完成", exact: true }),
  ).toHaveCount(0);

  await page.clock.fastForward(9_000);

  await expect(page.getByText(/224\s*g\s*まで注ぐ/)).toBeVisible();

  await page.clock.fastForward(1_000);

  await expect(
    page
      .getByRole("region", { name: "抽出の進行" })
      .getByText("落ち切り", { exact: true }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "完成", exact: true }),
  ).toBeVisible();

  await page.reload();

  await expect(
    page
      .getByRole("region", { name: "抽出の進行" })
      .getByText("落ち切り", { exact: true }),
  ).toBeVisible();
});

test("目安が最後の注湯以前のレシピは抽出前に編集を促す", async ({ page }) => {
  await prepareBrewTimeline(65);

  await login(page);

  await addOrder(page);

  await page.getByRole("checkbox", { name: /テストブレンド/ }).check();

  await page.getByRole("button", { name: "抽出する", exact: true }).click();

  await expect(
    page.getByRole("alert").filter({ hasText: "レシピの落ち切りの目安" }),
  ).toBeVisible();

  await expect(page).toHaveURL(/\/barista\/orders$/);
});
