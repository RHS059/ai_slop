ALTER TABLE calibration_settings ADD COLUMN palette TEXT NOT NULL DEFAULT 'rgb' CHECK (palette IN ('neutral','rgb'));
