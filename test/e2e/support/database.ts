import pg from "pg";

const { Client } = pg;

const databaseUrl = new URL(process.env.DATABASE_URL ?? "http://invalid");

const localDatabase = ["127.0.0.1", "localhost", "[::1]"].includes(
  databaseUrl.hostname,
);

const testDatabase = /^\/barista_flow_e2e_[a-f0-9]{24}$/.test(
  databaseUrl.pathname,
);

if (
  process.env.E2E_RUN !== "1" ||
  !localDatabase ||
  databaseUrl.port !== "54322" ||
  !testDatabase
) {
  throw new Error("分離されたローカルE2EテストDBが必要です。");
}

/**
 * テストごとに専用DBを初期化し、注文と抽出に使うデータを用意する。
 */
export async function prepareDatabase() {
  const client = new Client({ connectionString: databaseUrl.toString() });

  await client.connect();

  try {
    await client.query("BEGIN");

    await client.query(`
      TRUNCATE TABLE
        brew_orders, brew_pours, brews, orders, recommendations,
        recipe_pours, recipes, equipment_settings, grinders, drippers, beans
      RESTART IDENTITY
    `);

    await client.query(
      `INSERT INTO beans (name, shop_name, roast_level, updated_at)
       VALUES ($1, $2, $3, now())`,
      ["テストブレンド", "テストコーヒー", "MEDIUM"],
    );

    const grinder = await client.query<{ id: string }>(
      "INSERT INTO grinders (name, updated_at) VALUES ($1, now()) RETURNING id",
      ["テストミル"],
    );

    const dripper = await client.query<{ id: string }>(
      "INSERT INTO drippers (name, updated_at) VALUES ($1, now()) RETURNING id",
      ["テストドリッパー"],
    );

    await client.query(
      "INSERT INTO equipment_settings (grinder_id, dripper_id) VALUES ($1, $2)",
      [grinder.rows[0].id, dripper.rows[0].id],
    );

    const recipe = await client.query<{ id: string }>(
      `INSERT INTO recipes (name, coffee_grams, default_grinder_id, default_grind_setting,
        default_water_temperature, last_pour_target_seconds, drawdown_target_seconds, updated_at)
       VALUES ($1, 14, $2, 5.5, 92, 1, 3, now()) RETURNING id`,
      ["テストレシピ", grinder.rows[0].id],
    );

    await client.query(
      `INSERT INTO recipe_pours (recipe_id, position, start_seconds, water_grams, note)
       VALUES ($1, 1, 0, 224, $2)`,
      [recipe.rows[0].id, "ゆっくり注ぐ"],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    await client.end();
  }
}

/**
 * 抽出画面の進行を確認できる複数投のレシピに変更する。
 */
export async function prepareBrewTimeline(manual: boolean) {
  const client = new Client({ connectionString: databaseUrl.toString() });

  await client.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `UPDATE recipes SET last_pour_target_seconds = $1, drawdown_target_seconds = $2`,
      [manual ? null : 80, manual ? null : 100],
    );

    await client.query("DELETE FROM recipe_pours");

    await client.query(`
      INSERT INTO recipe_pours (recipe_id, position, start_seconds, water_grams, note)
      SELECT id, 1, 0, 50.1, '蒸らす' FROM recipes
      UNION ALL
      SELECT id, 2, 35, 99.9, '優しく円を描く' FROM recipes
      UNION ALL
      SELECT id, 3, 65, 74, NULL FROM recipes
    `);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    await client.end();
  }
}
