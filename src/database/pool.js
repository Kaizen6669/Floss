import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL?.trim();
const ssl = process.env.DATABASE_SSL?.trim().toLowerCase() === 'true';

export const pool = connectionString ? new Pool({
  connectionString,
  ssl: ssl ? { rejectUnauthorized: true } : false,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  application_name: 'FLOSS'
}) : null;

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