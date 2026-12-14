-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'BREWING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RoastLevel" AS ENUM ('LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK');

-- CreateTable
CREATE TABLE "beans" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "shop_name" TEXT NOT NULL,
    "roast_level" "RoastLevel" NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "image_path" TEXT,
    "is_sold_out" BOOLEAN NOT NULL DEFAULT false,
    "farm_name" TEXT,
    "origin_code" TEXT,
    "processing_method_code" TEXT,
    "variety_codes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "beans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grinders" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "grinders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drippers" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "drippers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment_settings" (
    "id" BIGSERIAL NOT NULL,
    "singleton" BOOLEAN NOT NULL DEFAULT true,
    "grinder_id" BIGINT,
    "dripper_id" BIGINT,

    CONSTRAINT "equipment_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recipes" (
    "id" BIGSERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "coffee_grams" DECIMAL(8,1) NOT NULL,
    "default_grinder_id" BIGINT NOT NULL,
    "default_grind_setting" DECIMAL(8,1) NOT NULL,
    "default_water_temperature" DECIMAL(5,1) NOT NULL,
    "last_pour_target_seconds" INTEGER,
    "drawdown_target_seconds" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "recipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recipe_pours" (
    "id" BIGSERIAL NOT NULL,
    "recipe_id" BIGINT NOT NULL,
    "position" INTEGER NOT NULL,
    "start_seconds" INTEGER NOT NULL,
    "water_grams" DECIMAL(8,1) NOT NULL,
    "note" TEXT,

    CONSTRAINT "recipe_pours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendations" (
    "id" BIGSERIAL NOT NULL,
    "bean_id" BIGINT NOT NULL,
    "recipe_id" BIGINT NOT NULL,
    "grinder_id" BIGINT NOT NULL,
    "dripper_id" BIGINT NOT NULL,
    "grind_setting" DECIMAL(8,1) NOT NULL,
    "water_temperature" DECIMAL(5,1) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" BIGSERIAL NOT NULL,
    "order_number" SERIAL NOT NULL,
    "bean_id" BIGINT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "cancelled_at" TIMESTAMPTZ(3),

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brews" (
    "id" BIGSERIAL NOT NULL,
    "bean_id" BIGINT NOT NULL,
    "recipe_id" BIGINT NOT NULL,
    "grinder_id" BIGINT NOT NULL,
    "dripper_id" BIGINT NOT NULL,
    "bean_name" TEXT NOT NULL,
    "recipe_name" TEXT NOT NULL,
    "grinder_name" TEXT NOT NULL,
    "dripper_name" TEXT NOT NULL,
    "servings" DECIMAL(8,2) NOT NULL,
    "coffee_grams" DECIMAL(8,1) NOT NULL,
    "total_water_grams" DECIMAL(8,1) NOT NULL,
    "grind_setting" DECIMAL(8,1) NOT NULL,
    "water_temperature" DECIMAL(5,1) NOT NULL,
    "last_pour_target_seconds" INTEGER,
    "drawdown_target_seconds" INTEGER,
    "pouring_completed" BOOLEAN NOT NULL DEFAULT false,
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "drawdown_seconds" INTEGER,
    "note" TEXT,

    CONSTRAINT "brews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brew_pours" (
    "id" BIGSERIAL NOT NULL,
    "brew_id" BIGINT NOT NULL,
    "position" INTEGER NOT NULL,
    "start_seconds" INTEGER NOT NULL,
    "water_grams" DECIMAL(8,1) NOT NULL,
    "note" TEXT,

    CONSTRAINT "brew_pours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brew_orders" (
    "brew_id" BIGINT NOT NULL,
    "order_id" BIGINT NOT NULL,

    CONSTRAINT "brew_orders_pkey" PRIMARY KEY ("brew_id","order_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "equipment_settings_singleton_key" ON "equipment_settings"("singleton");

-- CreateIndex
CREATE UNIQUE INDEX "recipe_pours_recipe_id_position_key" ON "recipe_pours"("recipe_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "recommendations_bean_id_grinder_id_dripper_id_key" ON "recommendations"("bean_id", "grinder_id", "dripper_id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_number_key" ON "orders"("order_number");

-- CreateIndex
CREATE INDEX "orders_status_order_number_idx" ON "orders"("status", "order_number");

-- CreateIndex
CREATE INDEX "brews_completed_at_id_idx" ON "brews"("completed_at" DESC, "id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "brew_pours_brew_id_position_key" ON "brew_pours"("brew_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "brew_orders_order_id_key" ON "brew_orders"("order_id");

-- AddForeignKey
ALTER TABLE "equipment_settings" ADD CONSTRAINT "equipment_settings_grinder_id_fkey" FOREIGN KEY ("grinder_id") REFERENCES "grinders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipment_settings" ADD CONSTRAINT "equipment_settings_dripper_id_fkey" FOREIGN KEY ("dripper_id") REFERENCES "drippers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_default_grinder_id_fkey" FOREIGN KEY ("default_grinder_id") REFERENCES "grinders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recipe_pours" ADD CONSTRAINT "recipe_pours_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_bean_id_fkey" FOREIGN KEY ("bean_id") REFERENCES "beans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_grinder_id_fkey" FOREIGN KEY ("grinder_id") REFERENCES "grinders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_dripper_id_fkey" FOREIGN KEY ("dripper_id") REFERENCES "drippers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_bean_id_fkey" FOREIGN KEY ("bean_id") REFERENCES "beans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brews" ADD CONSTRAINT "brews_bean_id_fkey" FOREIGN KEY ("bean_id") REFERENCES "beans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brews" ADD CONSTRAINT "brews_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brews" ADD CONSTRAINT "brews_grinder_id_fkey" FOREIGN KEY ("grinder_id") REFERENCES "grinders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brews" ADD CONSTRAINT "brews_dripper_id_fkey" FOREIGN KEY ("dripper_id") REFERENCES "drippers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brew_pours" ADD CONSTRAINT "brew_pours_brew_id_fkey" FOREIGN KEY ("brew_id") REFERENCES "brews"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brew_orders" ADD CONSTRAINT "brew_orders_brew_id_fkey" FOREIGN KEY ("brew_id") REFERENCES "brews"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "brew_orders" ADD CONSTRAINT "brew_orders_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 普段使いの器具設定は全体で最大1件とする。
ALTER TABLE "equipment_settings"
  ADD CONSTRAINT "equipment_settings_singleton_check" CHECK ("singleton");

-- データAPIからの直接アクセスを許可せず、サーバー側で認可する。
ALTER TABLE "beans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "grinders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "drippers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "equipment_settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "recipes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "recipe_pours" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "recommendations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "brews" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "brew_pours" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "brew_orders" ENABLE ROW LEVEL SECURITY;
