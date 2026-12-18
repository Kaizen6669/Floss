import { Events } from 'discord.js';
import { config } from './config.js';
import { createClient } from './core/client.js';
import { loadCommands, loadEvents } from './core/loader.js';
import { startHealthServer } from './web/health.js';

const client = createClient();

await loadCommands(client);
await loadEvents(client);

client.once(Events.ClientReady, (readyClient) => {
  console.log(`[FLOSS] Logged in as ${readyClient.user.tag}`);
  console.log(`[FLOSS] Loaded ${readyClient.commands.size} commands`);
});

startHealthServer(config.port);

process.on('unhandledRejection', (reason) => {
  console.error('[FLOSS] Unhandled rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[FLOSS] Uncaught exception:', error);
});

await client.login(config.token);
