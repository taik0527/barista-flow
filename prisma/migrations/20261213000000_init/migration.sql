-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- Only one barista's default equipment settings are supported in release 1.

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'BREWING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RoastLevel" AS ENUM ('LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK');

-- CreateTable
CREATE TABLE "origins" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "origins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "varieties" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "varieties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "farms" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "farms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "processing_methods" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "processing_methods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "beans" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "roast_level" "RoastLevel" NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "is_sold_out" BOOLEAN NOT NULL DEFAULT false,
    "farm_id" UUID,
    "processing_method_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "beans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bean_origins" (
    "bean_id" UUID NOT NULL,
    "origin_id" UUID NOT NULL,

    CONSTRAINT "bean_origins_pkey" PRIMARY KEY ("bean_id","origin_id")
);

-- CreateTable
CREATE TABLE "bean_varieties" (
    "bean_id" UUID NOT NULL,
    "variety_id" UUID NOT NULL,

    CONSTRAINT "bean_varieties_pkey" PRIMARY KEY ("bean_id","variety_id")
);

-- CreateTable
CREATE TABLE "grinders" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "grinders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drippers" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "drippers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "grinder_id" UUID,
    "dripper_id" UUID,

    CONSTRAINT "equipment_settings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "equipment_settings_singleton" CHECK ("id" = 1)
);

-- CreateTable
CREATE TABLE "recipes" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "coffee_grams" DECIMAL(8,1) NOT NULL,
    "default_grinder_id" UUID NOT NULL,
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
    "id" UUID NOT NULL,
    "recipe_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "start_seconds" INTEGER NOT NULL,
    "water_grams" DECIMAL(8,1) NOT NULL,
    "note" TEXT,

    CONSTRAINT "recipe_pours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recommendations" (
    "id" UUID NOT NULL,
    "bean_id" UUID NOT NULL,
    "recipe_id" UUID NOT NULL,
    "grinder_id" UUID NOT NULL,
    "dripper_id" UUID NOT NULL,
    "grind_setting" DECIMAL(8,1) NOT NULL,
    "water_temperature" DECIMAL(5,1) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "recommendations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "order_number" SERIAL NOT NULL,
    "bean_id" UUID NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brews" (
    "id" UUID NOT NULL,
    "bean_id" UUID NOT NULL,
    "recipe_id" UUID NOT NULL,
    "grinder_id" UUID NOT NULL,
    "dripper_id" UUID NOT NULL,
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
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "drawdown_seconds" INTEGER,
    "note" TEXT,

    CONSTRAINT "brews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brew_pours" (
    "id" UUID NOT NULL,
    "brew_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "start_seconds" INTEGER NOT NULL,
    "water_grams" DECIMAL(8,1) NOT NULL,
    "note" TEXT,

    CONSTRAINT "brew_pours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brew_orders" (
    "brew_id" UUID NOT NULL,
    "order_id" UUID NOT NULL,

    CONSTRAINT "brew_orders_pkey" PRIMARY KEY ("brew_id","order_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "origins_name_key" ON "origins"("name");

-- CreateIndex
CREATE UNIQUE INDEX "varieties_name_key" ON "varieties"("name");

-- CreateIndex
CREATE UNIQUE INDEX "processing_methods_name_key" ON "processing_methods"("name");

-- CreateIndex
CREATE UNIQUE INDEX "recipe_pours_recipe_id_position_key" ON "recipe_pours"("recipe_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "recommendations_bean_id_recipe_id_grinder_id_dripper_id_key" ON "recommendations"("bean_id", "recipe_id", "grinder_id", "dripper_id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_number_key" ON "orders"("order_number");

-- CreateIndex
CREATE UNIQUE INDEX "brew_pours_brew_id_position_key" ON "brew_pours"("brew_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "brew_orders_order_id_key" ON "brew_orders"("order_id");

-- AddForeignKey
ALTER TABLE "beans" ADD CONSTRAINT "beans_farm_id_fkey" FOREIGN KEY ("farm_id") REFERENCES "farms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beans" ADD CONSTRAINT "beans_processing_method_id_fkey" FOREIGN KEY ("processing_method_id") REFERENCES "processing_methods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bean_origins" ADD CONSTRAINT "bean_origins_bean_id_fkey" FOREIGN KEY ("bean_id") REFERENCES "beans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bean_origins" ADD CONSTRAINT "bean_origins_origin_id_fkey" FOREIGN KEY ("origin_id") REFERENCES "origins"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bean_varieties" ADD CONSTRAINT "bean_varieties_bean_id_fkey" FOREIGN KEY ("bean_id") REFERENCES "beans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bean_varieties" ADD CONSTRAINT "bean_varieties_variety_id_fkey" FOREIGN KEY ("variety_id") REFERENCES "varieties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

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

-- Deny direct access through Supabase's Data API until explicit policies are added.
-- The server-side Prisma connection must perform its own authorization.
ALTER TABLE "origins" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "varieties" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "farms" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "processing_methods" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "beans" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bean_origins" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "bean_varieties" ENABLE ROW LEVEL SECURITY;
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
