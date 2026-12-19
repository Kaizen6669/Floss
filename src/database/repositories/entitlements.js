import { requireDatabase } from '../pool.js';

function isActive(row) {
  if (!row || row.tier !== 'premium') return false;
  const now = Date.now();
  return (!row.starts_at || new Date(row.starts_at).getTime() <= now) && (!row.expires_at || new Date(row.expires_at).getTime() > now);
}

export async function getEntitlements({ guildId, userId } = {}) {
  if (!guildId && !userId) throw new TypeError('guildId or userId is required.');
  const db = requireDatabase();
  const [guild, user] = await Promise.all([
    guildId ? db.query('SELECT tier, source, starts_at, expires_at FROM guild_entitlements WHERE guild_id = $1', [guildId]) : null,
    userId ? db.query('SELECT tier, source, starts_at, expires_at FROM user_entitlements WHERE user_id = $1', [userId]) : null
  ]);
  const guildRow = guild?.rows[0] ?? null;
  const userRow = user?.rows[0] ?? null;
  return { guild: { premium: isActive(guildRow), tier: isActive(guildRow) ? guildRow.tier : 'free', source: guildRow?.source ?? null, expiresAt: guildRow?.expires_at ?? null }, user: { premium: isActive(userRow), tier: isActive(userRow) ? userRow.tier : 'free', source: userRow?.source ?? null, expiresAt: userRow?.expires_at ?? null } };
}

export async function grantEntitlement({ scope, id, source = 'manual', startsAt = null, expiresAt = null }) {
  if (!['guild', 'user'].includes(scope) || !id) throw new TypeError('scope must be guild or user and id is required.');
  const db = requireDatabase();
  const table = scope === 'guild' ? 'guild_entitlements' : 'user_entitlements';
  const key = scope === 'guild' ? 'guild_id' : 'user_id';
  const result = await db.query(
    `INSERT INTO ${table} (${key}, tier, source, starts_at, expires_at) VALUES ($1, 'premium', $2, $3, $4)
     ON CONFLICT (${key}) DO UPDATE SET tier = 'premium', source = EXCLUDED.source, starts_at = EXCLUDED.starts_at, expires_at = EXCLUDED.expires_at, updated_at = NOW()
     RETURNING tier, source, starts_at, expires_at`, [id, source, startsAt, expiresAt]
  );
  return result.rows[0];
}

export async function revokeEntitlement({ scope, id }) {
  if (!['guild', 'user'].includes(scope) || !id) throw new TypeError('scope must be guild or user and id is required.');
  const db = requireDatabase();
  const table = scope === 'guild' ? 'guild_entitlements' : 'user_entitlements';
  const key = scope === 'guild' ? 'guild_id' : 'user_id';
  await db.query(`DELETE FROM ${table} WHERE ${key} = $1`, [id]);
}