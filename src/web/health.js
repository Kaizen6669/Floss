import express from 'express';

export function startHealthServer(port = 3000) {
  const app = express();

  app.get('/', (_request, response) => {
    response.json({ name: 'FLOSS', status: 'ok' });
  });

  app.get('/health', (_request, response) => {
    response.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
  });

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`[FLOSS] Health server listening on port ${port}`);
  });

  return server;
}
