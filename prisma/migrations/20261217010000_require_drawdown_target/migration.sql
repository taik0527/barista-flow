BEGIN;

ALTER TABLE "recipes"
  ALTER COLUMN "drawdown_target_seconds" SET NOT NULL,
  DROP COLUMN "last_pour_target_seconds";

ALTER TABLE "brews"
  ALTER COLUMN "drawdown_target_seconds" SET NOT NULL,
  DROP COLUMN "last_pour_target_seconds";

COMMIT;
