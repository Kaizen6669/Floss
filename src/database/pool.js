import pg from 'pg';
import { config } from '../config.js';

const { Pool } = pg;

export const pool = config.databaseUrl
  ? new Pool({
      connectionString: config.databaseUrl,
      ssl: config.databaseSsl ? { rejectUnauthorized: true } : false,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      application_name: 'FLOSS'
    })
  : null;

pool?.on('error', (error) => {
  console.error('[FLOSS:DATABASE] Unexpected idle client error:', error.message);
});

export function requireDatabase() {
  if (!pool) throw new Error('Database is not configured. Set DATABASE_URL before using persistent features.');
  return pool;
}

export async function closeDatabase() {
  if (pool) await pool.end();
}