CREATE TABLE IF NOT EXISTS doclens_files (
  owner_id text NOT NULL,
  drive_id text NOT NULL,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 512),
  bytes integer NOT NULL CHECK (bytes BETWEEN 1 AND 20971520),
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, drive_id)
);
CREATE INDEX IF NOT EXISTS doclens_recent ON doclens_files (owner_id, saved_at DESC);
