import { requireDatabase } from '../pool.js';

export async function getGuildSettings(guildId) {
  if (!guildId) throw new TypeError('guildId is required.');
  const db = requireDatabase();
  const result = await db.query('SELECT settings FROM guild_settings WHERE guild_id = $1', [guildId]);
  return result.rows[0]?.settings ?? {};
}

export async function updateGuildSettings(guildId, patch) {
  if (!guildId || !patch || typeof patch !== 'object' || Array.isArray(patch)) throw new TypeError('guildId and a settings object are required.');
  const db = requireDatabase();
  const result = await db.query(
    `INSERT INTO guild_settings (guild_id, settings) VALUES ($1, $2::jsonb)
     ON CONFLICT (guild_id) DO UPDATE SET settings = guild_settings.settings || EXCLUDED.settings, updated_at = NOW()
     RETURNING settings`, [guildId, JSON.stringify(patch)]
  );
  return result.rows[0].settings;
}