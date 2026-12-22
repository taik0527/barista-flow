import { afterAll, beforeEach } from "vitest";

import { prisma } from "./prisma";

beforeEach(async () => {
  await prisma.$executeRaw`
    TRUNCATE TABLE
      brew_orders, brew_pours, brews, orders, recommendations, menu_beans,
      menus, customers, brew_sessions,
      recipe_pours, recipes, equipment_settings, grinders, drippers, beans
    RESTART IDENTITY
  `;
});

afterAll(async () => {
  await prisma.$disconnect();
});
