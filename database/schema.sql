CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  npm VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  badge VARCHAR(50) NOT NULL DEFAULT 'Starter',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- statement-breakpoint

CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique
  ON users (LOWER(email));

-- statement-breakpoint

CREATE TABLE IF NOT EXISTS profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  campus VARCHAR(150) NOT NULL DEFAULT 'Kampus Demo',
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  badge VARCHAR(50) NOT NULL DEFAULT 'Starter',
  points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0),
  idr_equivalent INTEGER NOT NULL DEFAULT 0 CHECK (idr_equivalent >= 0),
  tier VARCHAR(50) NOT NULL DEFAULT 'Bronze',
  co2_saved_kg NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (co2_saved_kg >= 0),
  total_waste_kg NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_waste_kg >= 0),
  deposit_count INTEGER NOT NULL DEFAULT 0 CHECK (deposit_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- statement-breakpoint

CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  priority INTEGER NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- statement-breakpoint

CREATE INDEX IF NOT EXISTS todos_user_created_index
  ON todos (user_id, created_at DESC);

-- statement-breakpoint

CREATE INDEX IF NOT EXISTS todos_user_completed_index
  ON todos (user_id, is_completed);
