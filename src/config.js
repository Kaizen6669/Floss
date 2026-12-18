import 'dotenv/config';

const required = ['DISCORD_TOKEN', 'CLIENT_ID'];
const missing = required.filter((key) => !process.env[key]?.trim());

if (missing.length) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
}

const optionalPort = Number.parseInt(process.env.PORT || '3000', 10);
if (!Number.isInteger(optionalPort) || optionalPort < 1 || optionalPort > 65535) {
  throw new Error('PORT must be a valid TCP port between 1 and 65535.');
}

export const config = Object.freeze({
  token: process.env.DISCORD_TOKEN.trim(),
  clientId: process.env.CLIENT_ID.trim(),
  guildId: process.env.GUILD_ID?.trim() || null,
  port: optionalPort,
  lavalink: Object.freeze({
    primary: Object.freeze({
      id: 'NOVA-PRIMARY',
      host: process.env.LAVALINK_PRIMARY_HOST?.trim() || 'nova-lavalink.railway.internal',
      port: Number.parseInt(process.env.LAVALINK_PRIMARY_PORT || '2333', 10),
      password: process.env.LAVALINK_PRIMARY_PASSWORD?.trim() || ''
    }),
    secondary: Object.freeze({
      id: 'NOVA-SECONDARY',
      host: process.env.LAVALINK_SECONDARY_HOST?.trim() || 'nova-secondary.railway.internal',
      port: Number.parseInt(process.env.LAVALINK_SECONDARY_PORT || '2333', 10),
      password: process.env.LAVALINK_SECONDARY_PASSWORD?.trim() || ''
    })
  })
});
