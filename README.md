# FLOSS

A modular multipurpose Discord bot, built with Node.js 24+, Discord.js v14 and ES modules.

## Requirements

- Node.js 24 or newer
- A Discord application and bot token
- PostgreSQL 14+ for persistent modules
- Termux or any Node.js environment

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your Discord token and application client ID. Configure at least one Lavalink node. PostgreSQL is optional during early development; set `DATABASE_URL` when a database is provisioned.

## Database

Set `DATABASE_URL` to your PostgreSQL connection string. If your provider requires TLS, set `DATABASE_SSL=true`. Then run migrations:

```bash
npm run db:migrate
```

Migrations are ordered SQL files under `src/database/migrations`. Applied migrations are checksum-verified and protected by a PostgreSQL advisory lock. Do not edit an already-applied migration; add a new numbered migration instead. The migration command requires only `DATABASE_URL`, not Discord or Lavalink credentials.

## Development

```bash
npm run check
npm test
npm run validate:commands
npm run deploy
npm run dev
```

Set `GUILD_ID` to register commands to a test server. Leave it empty to register global commands.

## Project structure

- `src/commands` — slash command modules
- `src/events` — Discord event handlers
- `src/core` — client, loader and shared runtime
- `src/database` — PostgreSQL pool and versioned migrations
- `src/deploy-commands.js` — slash-command registration
- `src/web` — health endpoints

Never commit your `.env` file or share your bot token.