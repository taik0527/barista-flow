import "dotenv/config";

import { randomBytes, randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:net";

import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const { Client } = pg;

/**
 * テスト用サーバーに利用できるローカルポートを取得する。
 */
async function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();

    server.once("error", reject);

    server.listen(0, "127.0.0.1", () => {
      const address = server.address();

      if (!address || typeof address === "string") {
        server.close();

        reject(new Error("テスト用ポートを確保できませんでした。"));

        return;
      }

      const { port } = address;

      server.close((error) => {
        if (error) {
          reject(error);

          return;
        }

        resolve(port);
      });
    });
  });
}

/**
 * テスト専用DBと認証ユーザーを作成し、ブラウザテストを実行する。
 */
async function run() {
  const databaseUrl = process.env.DATABASE_URL;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!databaseUrl || !supabaseUrl || !serviceKey || !publishableKey) {
    throw new Error("ローカルSupabaseのDB接続・URL・キーを設定してください。");
  }

  const dbUrl = new URL(databaseUrl);

  const authUrl = new URL(supabaseUrl);

  const localHosts = ["127.0.0.1", "localhost", "[::1]"];

  const localDatabase =
    localHosts.includes(dbUrl.hostname) &&
    dbUrl.port === "54322" &&
    dbUrl.pathname === "/postgres";

  const localAuth =
    localHosts.includes(authUrl.hostname) &&
    authUrl.port === "54321" &&
    authUrl.protocol === "http:";

  if (!localDatabase || !localAuth) {
    throw new Error("E2EテストはローカルSupabaseでのみ実行できます。");
  }

  const name = `barista_flow_e2e_${randomBytes(12).toString("hex")}`;

  const email = `e2e-${randomBytes(12).toString("hex")}@example.com`;

  const password = randomBytes(24).toString("base64url");

  const admin = new Client({ connectionString: databaseUrl });

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  await admin.connect();

  let databaseCreated = false;

  const userId = randomUUID();

  let userCreated = false;

  let watchdog;

  let interrupted = false;

  let child;

  const interrupt = () => {
    interrupted = true;

    process.stderr.write("E2Eテストを中断し、一時データを片付けます。\n");

    if (child?.pid) {
      try {
        if (process.platform === "win32") {
          child.kill("SIGTERM");
        } else {
          process.kill(-child.pid, "SIGTERM");
        }
      } catch {
        // 子プロセスがすでに終了していれば後片付けへ進む。
      }
    }
  };

  const runCommand = async (command, args, env, message) => {
    if (interrupted) {
      throw new Error("E2Eテストを中断しました。");
    }

    child = spawn(command, args, {
      env,
      stdio: "inherit",
      detached: process.platform !== "win32",
    });

    const status = await new Promise((resolve, reject) => {
      child.once("error", reject);

      child.once("close", resolve);
    });

    child = undefined;

    if (interrupted) {
      throw new Error("E2Eテストを中断しました。");
    }

    if (status !== 0) {
      throw new Error(message);
    }
  };

  process.once("SIGINT", interrupt);

  process.once("SIGTERM", interrupt);

  process.once("SIGHUP", interrupt);

  try {
    watchdog = spawn(process.execPath, ["scripts/cleanup-e2e.mjs"], {
      env: {
        ...process.env,
        E2E_CLEANUP_DATABASE: name,
        E2E_CLEANUP_USER: userId,
        E2E_CLEANUP_EMAIL: email,
      },
      detached: true,
      stdio: ["ignore", "ignore", "ignore", "ipc"],
    });

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error("E2E後片付けを準備できませんでした。")),
        5000,
      );

      watchdog.once("message", () => {
        clearTimeout(timeout);

        resolve();
      });

      watchdog.once("error", (error) => {
        clearTimeout(timeout);

        reject(error);
      });

      watchdog.once("exit", () => {
        clearTimeout(timeout);

        reject(new Error("E2E後片付けを準備できませんでした。"));
      });
    });

    watchdog.unref();

    watchdog.channel?.unref();

    await admin.query(`CREATE DATABASE "${name}"`);

    databaseCreated = true;

    const created = await supabase.auth.admin.createUser({
      id: userId,
      email,
      password,
      email_confirm: true,
    });

    if (
      created.error ||
      !created.data.user ||
      created.data.user.id !== userId
    ) {
      throw new Error("テスト用の認証ユーザーを作成できませんでした。");
    }

    userCreated = true;

    dbUrl.pathname = `/${name}`;

    const port = await getAvailablePort();

    const env = {
      ...process.env,
      DATABASE_URL: dbUrl.toString(),
      BARISTA_USER_ID: userId,
      E2E_RUN: "1",
      E2E_PORT: String(port),
      E2E_EMAIL: email,
      E2E_PASSWORD: password,
      PLAYWRIGHT_BROWSERS_PATH: "0",
    };

    await runCommand(
      "npx",
      ["prisma", "migrate", "deploy"],
      env,
      "E2EテストDBのマイグレーションに失敗しました。",
    );

    await runCommand(
      "npm",
      ["run", "build"],
      env,
      "E2Eテスト用のビルドに失敗しました。",
    );

    await runCommand(
      "npx",
      ["playwright", "test", ...process.argv.slice(2)],
      env,
      "E2Eテストに失敗しました。",
    );
  } finally {
    let cleanupError;

    try {
      if (userCreated) {
        const result = await supabase.auth.admin.deleteUser(userId);

        if (result.error) {
          cleanupError = new Error(
            "テスト用認証ユーザーを削除できませんでした。ローカルSupabaseを確認してください。",
          );
        }
      }
    } finally {
      try {
        if (databaseCreated) {
          await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);
        }
      } finally {
        await admin.end();

        process.removeListener("SIGINT", interrupt);

        process.removeListener("SIGTERM", interrupt);

        process.removeListener("SIGHUP", interrupt);
      }
    }

    if (cleanupError) {
      throw cleanupError;
    }

    watchdog?.kill();
  }
}

await run();
