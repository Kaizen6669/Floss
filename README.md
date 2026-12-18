# FLOSS

A modular multipurpose Discord bot, built with Node.js 24+, Discord.js v14 and ES modules.

## Requirements

- Node.js 24 or newer
- A Discord application and bot token
- Termux or any Node.js environment

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your Discord bot token and application client ID.

## Development

```bash
npm run check
npm run deploy
npm run dev
```

Set `GUILD_ID` to register commands to a test server. Leave it empty to register global commands.

## Project structure

- `src/commands` — slash command modules
- `src/events` — Discord event handlers
- `src/core` — client, loader and shared runtime
- `src/deploy-commands.js` — slash-command registration
- `src/web` — optional health endpoint

Never commit your `.env` file or share your bot token.
