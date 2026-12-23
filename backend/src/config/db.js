import { Pool } from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { SCHEMA_SQL, HERO_SHOWCASE_10PACK, NEW_SPORTSWEAR_12PACK } from '../db/schema.js';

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
 * Matches a candidate list against live categories/subcategories without creating orphan names.
 */
export function resolveLiveProductCategoryRefs(item, liveCategories = [], liveSubcategories = []) {
  const cats = Array.isArray(liveCategories) ? liveCategories : [];
  const subs = Array.isArray(liveSubcategories) ? liveSubcategories : [];
  const catCandidates = Array.isArray(item?.catCandidates) ? item.catCandidates : [];
  const subCandidates = Array.isArray(item?.subCandidates) ? item.subCandidates : [];

  let catRow = null;
  for (const cand of catCandidates) {
    const low = cand.toLowerCase();
    catRow = cats.find((c) => c.name.toLowerCase() === low) || cats.find((c) => c.name.toLowerCase().includes(low) || low.includes(c.name.toLowerCase()));
    if (catRow) break;
  }
  if (!catRow && cats.length > 0) {
    catRow = cats[0];
  }

  let subRow = null;
  if (catRow) {
    const catSubs = subs.filter((s) => s.category_id === catRow.id);
    for (const cand of subCandidates) {
      const low = cand.toLowerCase();
      subRow = catSubs.find((s) => s.name.toLowerCase() === low) || catSubs.find((s) => s.name.toLowerCase().includes(low) || low.includes(s.name.toLowerCase()));
      if (subRow) break;
    }
  }

  return {
    categoryId: catRow?.id || null,
    categoryName: catRow?.name || catCandidates[0] || 'Sportswear',
    subcategoryId: subRow?.id || null,
    subcategoryName: subRow?.name || ''
  };
}

async function applyNewSportswear12Migration(client) {
  const migKey = 'new_sportswear_12pack_v1';
  const existingMig = await client.query(
    'SELECT 1 FROM schema_migrations WHERE key = $1 LIMIT 1',
    [migKey]
  );
  if (existingMig.rows.length) return;

  const catRes = await client.query(
    'SELECT id, name FROM categories WHERE is_active = true ORDER BY sort_order ASC, id ASC'
  );
  if (!catRes.rows.length) return;

  const subRes = await client.query(
    'SELECT id, category_id, name FROM subcategories WHERE is_active = true ORDER BY sort_order ASC, id ASC'
  );

  await client.query('BEGIN');
  try {
    const claim = await client.query(
      'INSERT INTO schema_migrations (key) VALUES ($1) ON CONFLICT (key) DO NOTHING RETURNING key',
      [migKey]
    );
    if (claim.rows.length) {
      // Push pre-existing catalog rows down so the new sequenced designs list first cleanly (#1..#12)
      await client.query(
        'UPDATE products SET sort_order = COALESCE(sort_order, 0) + 100 WHERE COALESCE(sort_order, 0) < 100'
      );

      for (let i = 0; i < NEW_SPORTSWEAR_12PACK.length; i++) {
        const item = NEW_SPORTSWEAR_12PACK[i];
        const refs = resolveLiveProductCategoryRefs(item, catRes.rows, subRes.rows);
        await client.query(
          `INSERT INTO products (
            sku, name, category_id, subcategory_id, category, subcategory,
            badge, price, image, back_image, sleeve, fit, fabric, color,
            description, sizes_available, show_sizes, show_in_carousel, sort_order, is_active
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, 0, $8, $9, $10, $11, $12, $13,
            $14, '["XS","S","M","L","XL","2XL","3XL","4XL"]'::jsonb, true, true, $15, true
          )
          ON CONFLICT (sku) DO UPDATE SET
            sort_order = EXCLUDED.sort_order,
            image = EXCLUDED.image,
            back_image = EXCLUDED.back_image,
            is_active = true`,
          [
            item.sku,
            item.name,
            refs.categoryId,
            refs.subcategoryId,
            refs.categoryName,
            refs.subcategoryName,
            item.badge,
            item.image,
            item.back_image,
            item.sleeve,
            item.fit,
            item.fabric,
            item.color,
            `Engineered for custom team orders with ${item.fabric} and full-bleed fade-proof dye sublimation.`,
            i + 1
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
      await applyNewSportswear12Migration(client);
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
