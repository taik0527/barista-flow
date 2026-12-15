import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const { Client } = pg;

const databaseUrl = new URL(process.env.DATABASE_URL ?? "http://invalid");

const supabaseUrl = new URL(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://invalid",
);

const databaseName = process.env.E2E_CLEANUP_DATABASE ?? "";

const userId = process.env.E2E_CLEANUP_USER ?? "";

const email = process.env.E2E_CLEANUP_EMAIL ?? "";

const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const hosts = ["127.0.0.1", "localhost", "[::1]"];

const safeDatabase =
  hosts.includes(databaseUrl.hostname) &&
  databaseUrl.port === "54322" &&
  databaseUrl.pathname === "/postgres";

const safeAuth =
  hosts.includes(supabaseUrl.hostname) &&
  supabaseUrl.port === "54321" &&
  supabaseUrl.protocol === "http:";

const safeName = /^barista_flow_e2e_[a-f0-9]{24}$/.test(databaseName);

const safeUser =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    userId,
  );

const safeEmail = /^e2e-[a-f0-9]{24}@example\.com$/.test(email);

if (
  !safeDatabase ||
  !safeAuth ||
  !safeName ||
  !safeUser ||
  !safeEmail ||
  !serviceKey ||
  !process.send
) {
  throw new Error("E2E後片付けの設定が不正です。");
}

/**
 * 中断時にこのテストが作成したユーザーとDBだけを削除する。
 */
async function cleanup() {
  const supabase = createClient(supabaseUrl.toString(), serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const admin = new Client({ connectionString: databaseUrl.toString() });

  try {
    const result = await supabase.auth.admin.getUserById(userId);

    if (result.data.user?.email === email) {
      await supabase.auth.admin.deleteUser(userId);
    }
  } finally {
    await admin.connect();

    try {
      await admin.query(
        `DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`,
      );
    } finally {
      await admin.end();
    }
  }
}

process.once("disconnect", () => {
  void cleanup();
});

process.send("ready");
