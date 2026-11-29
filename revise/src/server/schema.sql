-- Révise Malin : quiz partagés et résultats (tables préfixées rev_, RLS activée).
CREATE TABLE IF NOT EXISTS rev_quiz (
  id text PRIMARY KEY,
  fiche jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS rev_quiz_expires_idx ON rev_quiz (expires_at);
ALTER TABLE rev_quiz ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS rev_attempt (
  id bigserial PRIMARY KEY,
  quiz_id text NOT NULL REFERENCES rev_quiz(id) ON DELETE CASCADE,
  pseudo text NOT NULL,
  bonnes integer NOT NULL,
  total integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rev_attempt_quiz_idx ON rev_attempt (quiz_id, bonnes DESC, created_at);
ALTER TABLE rev_attempt ENABLE ROW LEVEL SECURITY;
