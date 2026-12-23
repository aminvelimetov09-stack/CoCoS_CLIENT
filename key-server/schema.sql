CREATE TABLE IF NOT EXISTS access_keys (
  key_hash TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('active', 'revoked')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER,
  max_devices INTEGER NOT NULL DEFAULT 1 CHECK (max_devices BETWEEN 1 AND 10)
);

CREATE TABLE IF NOT EXISTS key_devices (
  key_hash TEXT NOT NULL REFERENCES access_keys(key_hash) ON DELETE CASCADE,
  device_hash TEXT NOT NULL,
  activated_at INTEGER NOT NULL,
  PRIMARY KEY (key_hash, device_hash)
);

CREATE INDEX IF NOT EXISTS idx_key_devices_key_hash ON key_devices(key_hash);

-- Stores only a keyed hash of the client IP, never the raw address.
CREATE TABLE IF NOT EXISTS activation_limits (
  ip_hash TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
