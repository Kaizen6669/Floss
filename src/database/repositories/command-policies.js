import { requireDatabase } from '../pool.js';

export async function getCommandPolicy(guildId, commandName) {
  if (!guildId || !commandName) throw new TypeError('guildId and commandName are required.');
  const db = requireDatabase();
  const result = await db.query('SELECT policy FROM guild_command_policies WHERE guild_id = $1 AND command_name = $2', [guildId, commandName]);
  return result.rows[0]?.policy ?? {};
}

export async function setCommandPolicy(guildId, commandName, policy, actorId) {
  if (!guildId || !commandName || !policy || typeof policy !== 'object' || Array.isArray(policy)) throw new TypeError('A guild, command and policy object are required.');
  const db = requireDatabase();
  const result = await db.query(
    `INSERT INTO guild_command_policies (guild_id, command_name, policy, updated_by)
     VALUES ($1, $2, $3::jsonb, $4)
     ON CONFLICT (guild_id, command_name) DO UPDATE
     SET policy = EXCLUDED.policy, updated_by = EXCLUDED.updated_by, updated_at = NOW()
     RETURNING policy`, [guildId, commandName, JSON.stringify(policy), actorId ?? null]
  );
  return result.rows[0].policy;
}