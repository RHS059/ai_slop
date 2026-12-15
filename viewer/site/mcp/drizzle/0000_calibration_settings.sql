CREATE TABLE IF NOT EXISTS calibration_settings (
  user_id TEXT PRIMARY KEY,
  light TEXT NOT NULL CHECK (light IN ('top','window','both'))
);
