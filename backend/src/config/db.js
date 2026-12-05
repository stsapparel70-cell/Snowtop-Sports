import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { SCHEMA_SQL } from '../db/schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env if present (Vercel injects env vars directly)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

export const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 20000,
      idleTimeoutMillis: 30000,
      max: 10
    })
  : null;

let schemaReady = false;
let schemaPromise = null;
let lastConnectionError = null;

/**
 * Ensures PostgreSQL schema tables exist cleanly without fallback mock data.
 */
export async function ensureSchema() {
  if (!pool) {
    const err = new Error('DATABASE_URL environment variable is not configured.');
    err.status = 503;
    lastConnectionError = err.message;
    throw err;
  }

  if (schemaReady) return;
  if (schemaPromise) return schemaPromise;

  schemaPromise = (async () => {
    const client = await pool.connect();
    try {
      await client.query(SCHEMA_SQL);
      schemaReady = true;
      lastConnectionError = null;
    } catch (err) {
      lastConnectionError = err.message;
      schemaReady = false;
      schemaPromise = null;
      throw err;
    } finally {
      client.release();
    }
  })();

  return schemaPromise;
}

/**
 * Executes a parameterized PostgreSQL query against Neon directly.
 */
export async function query(text, params = []) {
  await ensureSchema();
  try {
    return await pool.query(text, params);
  } catch (err) {
    lastConnectionError = err.message;
    throw err;
  }
}

/**
 * Live ping check for /api/health diagnostics.
 */
export async function checkHealth() {
  if (!pool) {
    return {
      database_connected: false,
      provider: 'Unconfigured',
      error: 'DATABASE_URL environment variable is missing.'
    };
  }
  try {
    await ensureSchema();
    await pool.query('SELECT 1');
    lastConnectionError = null;
    const isNeon = connectionString.includes('neon.tech');
    return {
      database_connected: true,
      provider: isNeon ? 'Neon PostgreSQL' : 'PostgreSQL',
      error: null
    };
  } catch (err) {
    lastConnectionError = err.message;
    return {
      database_connected: false,
      provider: 'PostgreSQL',
      error: err.message
    };
  }
}

export function getLastError() {
  return lastConnectionError;
}
