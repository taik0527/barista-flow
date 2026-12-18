BEGIN;

ALTER TABLE "recipes"
  ALTER COLUMN "drawdown_target_seconds" SET NOT NULL;

ALTER TABLE "brews"
  ALTER COLUMN "drawdown_target_seconds" SET NOT NULL;

COMMIT;
