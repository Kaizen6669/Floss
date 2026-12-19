CREATE TABLE guild_settings (
  guild_id TEXT PRIMARY KEY,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_profiles (
  user_id TEXT PRIMARY KEY,
  profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE moderation_cases (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  guild_id TEXT NOT NULL,
  case_number INTEGER NOT NULL CHECK (case_number > 0),
  target_user_id TEXT NOT NULL,
  moderator_user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  reason TEXT,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (guild_id, case_number)
);
CREATE INDEX moderation_cases_target_idx ON moderation_cases (guild_id, target_user_id, created_at DESC);

CREATE TABLE economy_accounts (
  guild_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  wallet BIGINT NOT NULL DEFAULT 0 CHECK (wallet >= 0),
  bank BIGINT NOT NULL DEFAULT 0 CHECK (bank >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE economy_transactions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  guild_id TEXT NOT NULL,
  actor_user_id TEXT,
  from_user_id TEXT,
  to_user_id TEXT,
  amount BIGINT NOT NULL CHECK (amount > 0),
  transaction_type TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX economy_transactions_guild_time_idx ON economy_transactions (guild_id, created_at DESC);

CREATE TABLE reminders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id TEXT NOT NULL,
  channel_id TEXT,
  guild_id TEXT,
  message TEXT NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  delivered_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX reminders_pending_due_idx ON reminders (due_at) WHERE delivered_at IS NULL AND cancelled_at IS NULL;