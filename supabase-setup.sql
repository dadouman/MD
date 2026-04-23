-- Road to Lille-Hardelot — Setup Supabase
-- Exécuter une seule fois dans l'éditeur SQL de ton projet Supabase
-- (Project → SQL Editor → New query → colle et exécute)

-- Profil utilisateur (1 seule ligne, id = 1)
CREATE TABLE IF NOT EXISTS profiles (
  id         INTEGER PRIMARY KEY DEFAULT 1,
  age        INTEGER,
  weight_kg  NUMERIC,
  height_cm  NUMERIC,
  goal       TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Historique des séances
CREATE TABLE IF NOT EXISTS sessions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date       DATE NOT NULL DEFAULT CURRENT_DATE,
  type       TEXT,               -- 'Endurance', 'Tempo', 'Récupération', etc.
  duration   INTEGER,            -- durée en minutes
  rpe        INTEGER CHECK (rpe BETWEEN 1 AND 10),
  notes      TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Accès public (usage personnel — Row Level Security permissif)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Accès public profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Accès public sessions" ON sessions FOR ALL USING (true) WITH CHECK (true);
