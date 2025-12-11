-- Make pitch_zone_id optional on events
ALTER TABLE "events" ALTER COLUMN "pitch_zone_id" DROP NOT NULL;
