import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { SCHEMA_SQL, HERO_SHOWCASE_10PACK, FLAG_7V7_PRODUCTS_PACK } from '../db/schema.js';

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

async function applyHeroShowcaseMigration(client) {
  const migKey = 'hero_showcase_10pack_v1';
  const existingMig = await client.query(
    'SELECT 1 FROM schema_migrations WHERE key = $1 LIMIT 1',
    [migKey]
  );
  if (existingMig.rows.length) return;

  await client.query('BEGIN');
  try {
    const claim = await client.query(
      'INSERT INTO schema_migrations (key) VALUES ($1) ON CONFLICT (key) DO NOTHING RETURNING key',
      [migKey]
    );
    if (claim.rows.length) {
      const maxRes = await client.query('SELECT COALESCE(MAX(sort_order), 0)::int AS max_order FROM hero_cards');
      let order = Number(maxRes.rows[0]?.max_order || 0);
      for (const card of HERO_SHOWCASE_10PACK) {
        order += 1;
        await client.query(
          `INSERT INTO hero_cards (name, tag, front_img, back_img, sort_order, is_active)
           SELECT $1, $2, $3, '', $4, true
           WHERE NOT EXISTS (SELECT 1 FROM hero_cards WHERE front_img = $3)`,
          [card.name, card.tag, card.front_img, order]
        );
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  }
}

/**
 * One-time migration deleting catalog products only ("Our Products" / Shop),
 * leaving Hero Carousel (hero_cards) and Athlete Runway (runway_kits) completely untouched.
 */
async function applyClearAllProductsMigration(client) {
  const migKey = 'clear_all_products_v1';
  const existingMig = await client.query(
    'SELECT 1 FROM schema_migrations WHERE key = $1 LIMIT 1',
    [migKey]
  );
  if (existingMig.rows.length) return;

  await client.query('BEGIN');
  try {
    const claim = await client.query(
      'INSERT INTO schema_migrations (key) VALUES ($1) ON CONFLICT (key) DO NOTHING RETURNING key',
      [migKey]
    );
    if (claim.rows.length) {
      await client.query('DELETE FROM products');
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  }
}

/**
 * One-time migration inserting the 7 Flag/7v7 Sports Wear transparent studio products.
 */
async function apply7v7FlagPackMigration(client) {
  const migKey = '7v7_flag_pack_v1';
  const existingMig = await client.query(
    'SELECT 1 FROM schema_migrations WHERE key = $1 LIMIT 1',
    [migKey]
  );
  if (existingMig.rows.length) return;

  await client.query('BEGIN');
  try {
    const claim = await client.query(
      'INSERT INTO schema_migrations (key) VALUES ($1) ON CONFLICT (key) DO NOTHING RETURNING key',
      [migKey]
    );
    if (claim.rows.length) {
      for (const item of FLAG_7V7_PRODUCTS_PACK) {
        const catRes = await client.query(
          'SELECT id, name FROM categories WHERE LOWER(name) = LOWER($1) LIMIT 1',
          [item.category]
        );
        const catId = catRes.rows[0]?.id || null;
        const catName = catRes.rows[0]?.name || item.category;

        let subId = null;
        let subName = item.subcategory;
        if (catId && item.subcategory) {
          const subRes = await client.query(
            'SELECT id, name FROM subcategories WHERE category_id = $1 AND LOWER(name) = LOWER($2) LIMIT 1',
            [catId, item.subcategory]
          );
          subId = subRes.rows[0]?.id || null;
          if (subRes.rows[0]?.name) subName = subRes.rows[0].name;
        }

        await client.query(
          `INSERT INTO products (
            sku, name, category_id, subcategory_id, category, subcategory,
            badge, price, image, back_image, sleeve, fit, fabric, color,
            description, sizes_available, show_sizes, show_in_carousel, sort_order, is_active
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, 0.00, $8, '', $9, $10, $11, $12,
            $13, $14::jsonb, true, true, $15, true
          ) ON CONFLICT (sku) DO NOTHING`,
          [
            item.sku,
            item.name,
            catId,
            subId,
            catName,
            subName,
            item.badge,
            item.image,
            item.sleeve,
            item.fit,
            item.fabric,
            item.color,
            item.description,
            JSON.stringify(item.sizes_available),
            item.sort_order
          ]
        );
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  }
}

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
    let client;
    try {
      client = await pool.connect();
      await client.query(SCHEMA_SQL);
      await applyHeroShowcaseMigration(client);
      await applyClearAllProductsMigration(client);
      await apply7v7FlagPackMigration(client);
      schemaReady = true;
      lastConnectionError = null;
    } catch (err) {
      lastConnectionError = err.message;
      schemaReady = false;
      schemaPromise = null;
      throw err;
    } finally {
      if (client) client.release();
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
