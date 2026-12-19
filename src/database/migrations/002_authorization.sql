CREATE TABLE guild_command_policies (
  guild_id TEXT NOT NULL,
  command_name TEXT NOT NULL,
  policy JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (guild_id, command_name)
);

CREATE TABLE guild_entitlements (
  guild_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium')),
  source TEXT NOT NULL DEFAULT 'manual',
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_entitlements (
  user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium')),
  source TEXT NOT NULL DEFAULT 'manual',
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE command_vote_sessions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  guild_id TEXT NOT NULL,
  command_name TEXT NOT NULL,
  initiator_user_id TEXT NOT NULL,
  required_votes INTEGER NOT NULL CHECK (required_votes > 0),
  expires_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX command_vote_sessions_active_idx ON command_vote_sessions (guild_id, expires_at) WHERE completed_at IS NULL;

CREATE TABLE command_vote_ballots (
  session_id BIGINT NOT NULL REFERENCES command_vote_sessions(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (session_id, user_id)
);