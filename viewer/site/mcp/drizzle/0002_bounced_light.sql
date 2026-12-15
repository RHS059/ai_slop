ALTER TABLE calibration_settings ADD COLUMN bounced INTEGER NOT NULL DEFAULT 1 CHECK (bounced IN (0,1));
