import 'dotenv/config';

function requiredString(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function parsePort(name, value, fallback) {
  const raw = value?.trim() || String(fallback);
  if (!/^\d+$/.test(raw)) throw new Error(`${name} must be an integer TCP port.`);
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`${name} must be between 1 and 65535.`);
  return port;
}

function optionalNode(id, prefix, defaultHost) {
  const password = process.env[`${prefix}_PASSWORD`]?.trim() || '';
  const host = process.env[`${prefix}_HOST`]?.trim() || defaultHost;
  const port = parsePort(`${prefix}_PORT`, process.env[`${prefix}_PORT`], 2333);
  if (!password) return null;
  if (!host) throw new Error(`${prefix}_HOST is required when a password is configured.`);
  return Object.freeze({ id, host, port, password });
}

const port = parsePort('PORT', process.env.PORT, 3000);
const primary = optionalNode('NOVA-PRIMARY', 'LAVALINK_PRIMARY', 'nova-lavalink.railway.internal');
const secondary = optionalNode('NOVA-SECONDARY', 'LAVALINK_SECONDARY', 'nova-secondary.railway.internal');
const nodes = [primary, secondary].filter(Boolean);
if (nodes.length === 0) throw new Error('Configure at least one Lavalink node password (LAVALINK_PRIMARY_PASSWORD or LAVALINK_SECONDARY_PASSWORD).');

export const config = Object.freeze({
  token: requiredString('DISCORD_TOKEN'),
  clientId: requiredString('CLIENT_ID'),
  guildId: process.env.GUILD_ID?.trim() || null,
  port,
  logLevel: process.env.LOG_LEVEL?.trim().toLowerCase() || 'info',
  databaseUrl: process.env.DATABASE_URL?.trim() || null,
  databaseSsl: process.env.DATABASE_SSL?.trim().toLowerCase() === 'true',
  lavalink: Object.freeze({ nodes: Object.freeze(nodes) })
});