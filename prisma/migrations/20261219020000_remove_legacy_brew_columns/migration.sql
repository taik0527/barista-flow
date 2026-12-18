BEGIN;

ALTER TABLE "recipes"
  DROP COLUMN "last_pour_target_seconds";

ALTER TABLE "brews"
  DROP COLUMN "last_pour_target_seconds",
  DROP COLUMN "pouring_completed";

COMMIT;
