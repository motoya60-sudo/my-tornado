-- Migration script to update existing database schema
-- Run this script to update field names in sleep_records table

-- Step 1: Add new columns
ALTER TABLE sleep_records ADD COLUMN in_bed_start TEXT;
ALTER TABLE sleep_records ADD COLUMN in_bed_end TEXT;
ALTER TABLE sleep_records ADD COLUMN deep_sleep_minutes INTEGER;
ALTER TABLE sleep_records ADD COLUMN rem_sleep_minutes INTEGER;

-- Step 2: Migrate existing data (if any)
UPDATE sleep_records 
SET 
  in_bed_start = hk_in_bed_start,
  in_bed_end = hk_in_bed_end,
  deep_sleep_minutes = hk_deep_minutes,
  rem_sleep_minutes = hk_rem_minutes
WHERE hk_in_bed_start IS NOT NULL OR hk_in_bed_end IS NOT NULL;

-- Step 3: Drop old columns (optional - uncomment if you want to remove old columns)
-- ALTER TABLE sleep_records DROP COLUMN hk_in_bed_start;
-- ALTER TABLE sleep_records DROP COLUMN hk_in_bed_end;
-- ALTER TABLE sleep_records DROP COLUMN hk_deep_minutes;
-- ALTER TABLE sleep_records DROP COLUMN hk_rem_minutes;

-- Note: Keep legacy columns (sleep_at, wakeup_at) for backward compatibility
-- You can remove them later if they're no longer needed
