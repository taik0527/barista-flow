-- 旧アプリが書き込む注文も受け付けられるよう、追加カラムは互換性を維持する。
ALTER TYPE "OrderStatus" ADD VALUE IF NOT EXISTS 'PREPARING';

CREATE TYPE "MenuType" AS ENUM ('DRIP', 'COLD_BREW', 'ESPRESSO');
CREATE TYPE "OrderCancelReason" AS ENUM ('CUSTOMER', 'BARISTA', 'SESSION_CANCELLED', 'EXPIRED');

CREATE TABLE "menus" (
    "id" BIGSERIAL NOT NULL,
    "type" "MenuType" NOT NULL,
    "is_sold_out" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "menus_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "menus_type_key" ON "menus"("type");

CREATE TABLE "menu_beans" (
    "menu_id" BIGINT NOT NULL,
    "bean_id" BIGINT NOT NULL,
    CONSTRAINT "menu_beans_pkey" PRIMARY KEY ("menu_id", "bean_id"),
    CONSTRAINT "menu_beans_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menus"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "menu_beans_bean_id_fkey" FOREIGN KEY ("bean_id") REFERENCES "beans"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "customers" (
    "id" BIGSERIAL NOT NULL,
    "nickname" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "customers_token_hash_key" ON "customers"("token_hash");

CREATE TABLE "brew_sessions" (
    "id" BIGSERIAL NOT NULL,
    "scheduled_at" TIMESTAMPTZ(3) NOT NULL,
    "cancelled_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "brew_sessions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "brew_sessions_scheduled_at_idx" ON "brew_sessions"("scheduled_at");

-- 既存テーブルと同様、Data APIから直接アクセスできないようにする。
ALTER TABLE "menus" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "menu_beans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "customers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "brew_sessions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "orders"
    ADD COLUMN "menu_id" BIGINT,
    ADD COLUMN "type" "MenuType" NOT NULL DEFAULT 'DRIP',
    ADD COLUMN "temperature" TEXT DEFAULT 'HOT',
    ADD COLUMN "customer_id" BIGINT,
    ADD COLUMN "brew_session_id" BIGINT,
    ADD COLUMN "cancel_reason" "OrderCancelReason",
    ADD CONSTRAINT "orders_menu_id_fkey" FOREIGN KEY ("menu_id") REFERENCES "menus"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT "orders_brew_session_id_fkey" FOREIGN KEY ("brew_session_id") REFERENCES "brew_sessions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "orders_brew_session_id_status_idx" ON "orders"("brew_session_id", "status");
CREATE UNIQUE INDEX "orders_one_open_per_customer_idx" ON "orders"("customer_id")
    WHERE "customer_id" IS NOT NULL AND "status" NOT IN ('COMPLETED', 'CANCELLED');

-- 既存の豆と注文をドリップのメニューに紐づける。
INSERT INTO "menus" ("type", "updated_at") VALUES ('DRIP', CURRENT_TIMESTAMP);
INSERT INTO "menu_beans" ("menu_id", "bean_id")
    SELECT "menus"."id", "beans"."id" FROM "menus" CROSS JOIN "beans"
    WHERE "menus"."type" = 'DRIP';
UPDATE "orders" SET "menu_id" = (SELECT "id" FROM "menus" WHERE "type" = 'DRIP');
