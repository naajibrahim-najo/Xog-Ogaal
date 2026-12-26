CREATE TABLE IF NOT EXISTS collections (
  name text PRIMARY KEY,
  entries jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
