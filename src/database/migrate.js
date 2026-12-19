import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, requireDatabase } from './pool.js';

const db = requireDatabase();
const client = await db.connect();
const directory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');
const lockId = 7_304_221;
let locked = false;

try {
  await client.query('SELECT pg_advisory_lock($1)', [lockId]);
  locked = true;
  await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, checksum TEXT NOT NULL, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  const files = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();
  for (const filename of files) {
    const sql = await readFile(path.join(directory, filename), 'utf8');
    const checksum = createHash('sha256').update(sql).digest('hex');
    const existing = await client.query('SELECT checksum FROM schema_migrations WHERE version = $1', [filename]);
    if (existing.rowCount) {
      if (existing.rows[0].checksum !== checksum) throw new Error(`Applied migration was modified: ${filename}`);
      console.log(`[FLOSS:DB] Already applied: ${filename}`);
      continue;
    }
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version, checksum) VALUES ($1, $2)', [filename, checksum]);
      await client.query('COMMIT');
      console.log(`[FLOSS:DB] Applied: ${filename}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }
} catch (error) {
  console.error('[FLOSS:DB] Migration failed:', error.message);
  process.exitCode = 1;
} finally {
  if (locked) {
    try { await client.query('SELECT pg_advisory_unlock($1)', [lockId]); }
    catch (error) { console.error('[FLOSS:DB] Could not release migration lock:', error.message); }
  }
  client.release();
  await pool.end();
}