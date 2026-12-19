import { LavalinkManager } from 'lavalink-client';
import { config } from '../config.js';
import { logger } from '../core/logger.js';

export function createLavalinkManager(client) {
  const manager = new LavalinkManager({
    nodes: config.lavalink.nodes.map((node) => ({
      id: node.id, host: node.host, port: node.port, authorization: node.password,
      secure: false, retryAmount: 10, retryDelay: 5000
    })),
    sendToShard: (guildId, payload) => {
      const guild = client.guilds.cache.get(guildId);
      guild?.shard?.send(payload);
    },
    client: { id: config.clientId, username: 'FLOSS' },
    autoSkip: true,
    playerOptions: {
      clientBasedPositionUpdateInterval: 150,
      defaultSearchPlatform: 'ytmsearch',
      onDisconnect: { autoReconnect: true, destroyPlayer: false },
      onEmptyQueue: { destroyAfterMs: 30_000 }
    },
    queueOptions: { maxPreviousTracks: 25 }
  });

  manager.nodeManager.on('connect', async (node) => {
    logger.info('LAVALINK', `Connected to ${node.id}`);
    try {
      await node.updateSession(true, 360_000);
      logger.info('LAVALINK', `Session resuming enabled for ${node.id}`);
    } catch (error) { logger.error('LAVALINK', `Could not enable session resuming for ${node.id}`, error); }
  });
  manager.nodeManager.on('reconnecting', (node) => logger.warn('LAVALINK', `Reconnecting to ${node.id}`));
  manager.nodeManager.on('disconnect', (node, reason) => logger.warn('LAVALINK', `Disconnected from ${node.id}`, reason ?? 'No reason supplied'));
  manager.nodeManager.on('error', (node, error) => logger.error('LAVALINK', `Node error on ${node.id}`, error));
  manager.nodeManager.on('resumed', (node) => logger.info('LAVALINK', `Session resumed on ${node.id}`));
  manager.on('trackStart', (player, track) => logger.info('MUSIC', `Started in ${player.guildId}: ${track.info.title}`));
  manager.on('trackEnd', (player, track, payload) => logger.info('MUSIC', `Track ended in ${player.guildId}: ${track.info.title} (${payload?.reason ?? 'unknown'})`));
  manager.on('trackError', (player, track, payload) => logger.error('MUSIC', `Track error in ${player.guildId}: ${track?.info?.title ?? 'unknown track'}`, payload));
  return manager;
}

export async function initializeLavalink(client, manager) {
  await manager.init({ id: client.user.id, username: client.user.username });
  const connected = [...manager.nodeManager.nodes.values()].filter((node) => node.connected).map((node) => node.id);
  logger.info('LAVALINK', `Initialized. Connected nodes: ${connected.join(', ') || 'none'}`);
  return connected;
}