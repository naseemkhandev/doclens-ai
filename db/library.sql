CREATE TABLE IF NOT EXISTS doclens_uploads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id text NOT NULL,
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 512),
  bytes integer NOT NULL CHECK (bytes BETWEEN 5 AND 20971520),
  encryption_key text NOT NULL,
  file_key text UNIQUE,
  file_url text,
  saved_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS doclens_uploads_recent ON doclens_uploads (owner_id, saved_at DESC);
