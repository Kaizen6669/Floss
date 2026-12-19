import { Events } from 'discord.js';
import { config } from './config.js';
import { createClient } from './core/client.js';
import { logger } from './core/logger.js';
import { closeDatabase } from './database/pool.js';
import { loadCommands, loadEvents } from './core/loader.js';
import { createLavalinkManager, initializeLavalink } from './music/lavalink.js';
import { startHealthServer } from './web/health.js';

const client = createClient();
client.lavalink = createLavalinkManager(client);
let shuttingDown = false;
let lavalinkInitialization = 'waiting';
const healthServer = startHealthServer(config.port, () => {
  const nodes = [...client.lavalink.nodeManager.nodes.values()];
  return {
    discord: client.isReady() ? 'connected' : (shuttingDown ? 'shutting_down' : 'connecting'),
    lavalink: { connected: nodes.filter((node) => node.connected).length, total: nodes.length, nodes: nodes.map((node) => ({ id: node.id, connected: Boolean(node.connected) })) },
    musicInitialization: lavalinkInitialization
  };
});

client.on('raw', (packet) => client.lavalink.sendRawData(packet));
await loadCommands(client);
await loadEvents(client);
logger.info('BOOT', `Loaded ${client.commands.size} commands`);

client.once(Events.ClientReady, async (readyClient) => {
  logger.info('DISCORD', `Logged in as ${readyClient.user.tag}`);
  lavalinkInitialization = 'initializing';
  try {
    await initializeLavalink(client, client.lavalink);
    lavalinkInitialization = 'initialized';
  } catch (error) {
    lavalinkInitialization = 'failed';
    logger.error('LAVALINK', 'Initialization failed', error);
  }
});

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.warn('PROCESS', `Received ${signal}; shutting down`);
  const forceExit = setTimeout(() => {
    logger.error('PROCESS', 'Graceful shutdown timed out; forcing exit');
    process.exit(1);
  }, 10_000);
  forceExit.unref();
  try {
    await client.destroy();
    await closeDatabase();
    await new Promise((resolve) => healthServer.close(resolve));
    logger.info('PROCESS', 'Shutdown completed');
    process.exitCode = exitCode;
  } catch (error) {
    logger.error('PROCESS', 'Shutdown failed', error);
    process.exitCode = 1;
  } finally { clearTimeout(forceExit); }
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => logger.error('PROCESS', 'Unhandled rejection', reason));
process.once('uncaughtException', (error) => {
  logger.error('PROCESS', 'Uncaught exception; terminating safely', error);
  void shutdown('uncaughtException', 1);
});

try {
  await client.login(config.token);
} catch (error) {
  logger.error('DISCORD', 'Login failed', error);
  await shutdown('login failure', 1);
}