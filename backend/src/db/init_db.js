import { ensureSchema, pool } from '../config/db.js';

async function main() {
  console.log('Initializing Neon PostgreSQL schema...');
  await ensureSchema();
  console.log('Schema initialized cleanly with all tables and indexes.');
  if (pool) await pool.end();
}

main().catch(async (err) => {
  console.error('Database initialization failed:', err.message);
  if (pool) await pool.end().catch(() => {});
  process.exit(1);
});
