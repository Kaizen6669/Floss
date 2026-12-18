import { LavalinkManager } from 'lavalink-client';
import { config } from '../config.js';

export function createLavalinkManager(client) {
  const nodes = [config.lavalink.primary, config.lavalink.secondary];

  const missing = nodes.filter((node) => !node.password);
  if (missing.length) {
    throw new Error(
      `Missing Lavalink password environment variables for: ${missing.map((node) => node.id).join(', ')}`
    );
  }

  const manager = new LavalinkManager({
    nodes: nodes.map((node) => ({
      id: node.id,
      host: node.host,
      port: node.port,
      authorization: node.password,
      secure: false,
      retryAmount: 10,
      retryDelay: 5000
    })),
    sendToShard: (guildId, payload) => {
      const guild = client.guilds.cache.get(guildId);
      guild?.shard?.send(payload);
    },
    client: {
      id: config.clientId,
      username: 'FLOSS'
    },
    autoSkip: true,
    playerOptions: {
      clientBasedPositionUpdateInterval: 150,
      defaultSearchPlatform: 'ytmsearch',
      onDisconnect: {
        autoReconnect: true,
        destroyPlayer: false
      },
      onEmptyQueue: {
        destroyAfterMs: 30_000
      }
    },
    queueOptions: {
      maxPreviousTracks: 25
    }
  });

  manager.nodeManager.on('connect', async (node) => {
    console.log(`[FLOSS:MUSIC] Connected to ${node.id}`);
    try {
      await node.updateSession(true, 360_000);
      console.log(`[FLOSS:MUSIC] Session resuming enabled for ${node.id}`);
    } catch (error) {
      console.error(`[FLOSS:MUSIC] Could not enable session resuming for ${node.id}:`, error);
    }
  });

  manager.nodeManager.on('reconnecting', (node) => {
    console.warn(`[FLOSS:MUSIC] Reconnecting to ${node.id}`);
  });

  manager.nodeManager.on('disconnect', (node, reason) => {
    console.warn(`[FLOSS:MUSIC] Disconnected from ${node.id}:`, reason ?? 'No reason supplied');
  });

  manager.nodeManager.on('error', (node, error) => {
    console.error(`[FLOSS:MUSIC] Node error on ${node.id}:`, error);
  });

  manager.nodeManager.on('resumed', (node) => {
    console.log(`[FLOSS:MUSIC] Lavalink session resumed on ${node.id}`);
  });

  manager.on('trackStart', (player, track) => {
    console.log(`[FLOSS:MUSIC] Started in ${player.guildId}: ${track.info.title}`);
  });

  manager.on('trackEnd', (player, track, payload) => {
    console.log(`[FLOSS:MUSIC] Track ended in ${player.guildId}: ${track.info.title} (${payload?.reason ?? 'unknown'})`);
  });

  manager.on('trackError', (player, track, payload) => {
    console.error(`[FLOSS:MUSIC] Track error in ${player.guildId}: ${track?.info?.title ?? 'unknown track'}`, payload);
  });

  return manager;
}

export async function initializeLavalink(client, manager) {
  await manager.init({
    id: client.user.id,
    username: client.user.username
  });

  const connected = [...manager.nodeManager.nodes.values()]
    .filter((node) => node.connected)
    .map((node) => node.id);

  console.log(`[FLOSS:MUSIC] Lavalink initialized. Connected nodes: ${connected.join(', ') || 'none'}`);
  return connected;
}
