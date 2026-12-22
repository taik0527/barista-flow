-- 初回移行後に旧アプリで登録された豆と注文もドリップへ紐づける。
INSERT INTO "menu_beans" ("menu_id", "bean_id")
    SELECT "menus"."id", "beans"."id" FROM "menus" CROSS JOIN "beans"
    WHERE "menus"."type" = 'DRIP'
    ON CONFLICT ("menu_id", "bean_id") DO NOTHING;

UPDATE "orders"
    SET "menu_id" = (SELECT "id" FROM "menus" WHERE "type" = 'DRIP')
    WHERE "menu_id" IS NULL;
