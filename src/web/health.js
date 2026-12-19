import express from 'express';
import { logger } from '../core/logger.js';

export function startHealthServer(port = 3000, getHealth = () => ({})) {
  const app = express();
  app.disable('x-powered-by');
  app.get('/', (_request, response) => response.json({ name: 'FLOSS', status: 'ok' }));
  app.get('/health/live', (_request, response) => response.status(200).json({ status: 'alive', timestamp: new Date().toISOString() }));
  app.get(['/health', '/health/ready'], (_request, response) => {
    const snapshot = getHealth();
    const ready = snapshot.discord === 'connected' && snapshot.lavalink?.connected > 0;
    response.status(ready ? 200 : 503).json({ name: 'FLOSS', status: ready ? 'ready' : 'degraded', ...snapshot, timestamp: new Date().toISOString() });
  });
  const server = app.listen(port, '0.0.0.0', () => logger.info('HTTP', `Health server listening on port ${port}`));
  server.on('error', (error) => logger.error('HTTP', 'Health server error', error));
  return server;
}