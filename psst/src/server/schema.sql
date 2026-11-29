-- Psst : tables préfixées psst_ (même base que BookSync, données séparées). RLS activée.
CREATE TABLE IF NOT EXISTS psst_secret (
  id text PRIMARY KEY,
  ciphertext text NOT NULL,
  iv text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS psst_secret_expires_idx ON psst_secret (expires_at);
ALTER TABLE psst_secret ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS psst_clip (
  code text PRIMARY KEY,
  body text NOT NULL,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS psst_clip_expires_idx ON psst_clip (expires_at);
ALTER TABLE psst_clip ENABLE ROW LEVEL SECURITY;
