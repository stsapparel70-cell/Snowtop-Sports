import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, parseId, slugify } from '../utils/slug.js';

const router = express.Router();

const RESOURCE_CONFIG = {
  'hero-cards': {
    table: 'hero_cards',
    orderBy: 'sort_order ASC, id ASC',
    required: ['name', 'front_img'],
    columns: [
      { key: 'name', type: 'string', def: '' },
      { key: 'tag', type: 'string', def: 'Custom Kit' },
      { key: 'front_img', type: 'string', def: '' },
      { key: 'back_img', type: 'string', def: '' },
      { key: 'sort_order', type: 'int', def: 0 },
      { key: 'is_active', type: 'bool', def: true }
    ]
  },
  'runway-kits': {
    table: 'runway_kits',
    orderBy: 'sort_order ASC, id ASC',
    required: ['pill_label', 'title', 'image'],
    columns: [
      { key: 'series_label', type: 'string', def: '7V7 ARENA SERIES' },
      { key: 'pill_label', type: 'string', def: '' },
      { key: 'swatch_bg', type: 'string', def: '#E50914' },
      { key: 'title', type: 'string', def: '' },
      { key: 'description', type: 'string', def: '' },
      { key: 'fabric', type: 'string', def: '260 GSM 4-Way Compression' },
      { key: 'fit_profile', type: 'string', def: 'Pro Second-Skin 7v7 Fit' },
      { key: 'stitching', type: 'string', def: '4-Needle Reinforced Flatlock' },
      { key: 'color', type: 'string', def: '' },
      { key: 'target_category', type: 'string', def: '' },
      { key: 'image', type: 'string', def: '' },
      { key: 'alt_text', type: 'string', def: '' },
      { key: 'sort_order', type: 'int', def: 0 },
      { key: 'is_active', type: 'bool', def: true }
    ]
  },
  'explore-categories': {
    table: 'explore_categories',
    orderBy: 'sort_order ASC, id ASC',
    required: ['name', 'image'],
    columns: [
      { key: 'code', type: 'string', def: '01' },
      { key: 'division', type: 'string', def: '' },
      { key: 'name', type: 'string', def: '' },
      { key: 'description', type: 'string', def: '' },
      { key: 'slug', type: 'slug', from: 'name' },
      { key: 'catalog_cat', type: 'string', def: '' },
      { key: 'image', type: 'string', def: '' },
      { key: 'cutout', type: 'bool', def: false },
      { key: 'cover', type: 'bool', def: false },
      { key: 'sort_order', type: 'int', def: 0 },
      { key: 'is_active', type: 'bool', def: true }
    ]
  },
  testimonials: {
    table: 'testimonials',
    orderBy: 'sort_order ASC, id ASC',
    required: ['author', 'quote'],
    columns: [
      { key: 'author', type: 'string', def: '' },
      { key: 'role', type: 'string', def: '' },
      { key: 'sport', type: 'string', def: '' },
      { key: 'quote', type: 'string', def: '' },
      { key: 'avatar', type: 'string', def: '' },
      { key: 'rating', type: 'int', def: 5 },
      { key: 'sort_order', type: 'int', def: 0 },
      { key: 'is_active', type: 'bool', def: true }
    ]
  },
  faqs: {
    table: 'faqs',
    orderBy: 'sort_order ASC, id ASC',
    required: ['question', 'answer'],
    columns: [
      { key: 'category', type: 'string', def: 'ordering' },
      { key: 'question', type: 'string', def: '' },
      { key: 'answer', type: 'string', def: '' },
      { key: 'sort_order', type: 'int', def: 0 },
      { key: 'is_active', type: 'bool', def: true }
    ]
  }
};

function coerceValue(col, rawValue, body) {
  if (col.type === 'slug') {
    return slugify(rawValue || body[col.from] || '', col.key);
  }
  if (col.type === 'int') {
    const parsed = Number.parseInt(rawValue, 10);
    return Number.isFinite(parsed) ? parsed : col.def;
  }
  if (col.type === 'bool') {
    return rawValue !== undefined ? Boolean(rawValue) : col.def;
  }
  return rawValue !== undefined && rawValue !== null ? String(rawValue).trim() : col.def;
}

function setNoStore(res) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
}

async function getStorefrontSyncMeta() {
  const result = await query(`
    SELECT
      (
        SELECT COALESCE(
          md5(
            string_agg(
              concat_ws(
                ':',
                id,
                sort_order,
                COALESCE(name, ''),
                COALESCE(tag, ''),
                md5(COALESCE(front_img, '')),
                md5(COALESCE(back_img, ''))
              ),
              '|' ORDER BY sort_order ASC, id ASC
            )
          ),
          'empty'
        )
        FROM hero_cards
        WHERE is_active = true
      ) AS hero_cards,
      (
        SELECT COALESCE(
          md5(
            string_agg(
              concat_ws(
                ':',
                id,
                sort_order,
                COALESCE(series_label, ''),
                COALESCE(pill_label, ''),
                COALESCE(swatch_bg, ''),
                COALESCE(title, ''),
                COALESCE(description, ''),
                COALESCE(fabric, ''),
                COALESCE(fit_profile, ''),
                COALESCE(stitching, ''),
                COALESCE(color, ''),
                COALESCE(target_category, ''),
                md5(COALESCE(image, ''))
              ),
              '|' ORDER BY sort_order ASC, id ASC
            )
          ),
          'empty'
        )
        FROM runway_kits
        WHERE is_active = true
      ) AS runway_kits
  `);

  return result.rows[0] || { hero_cards: 'empty', runway_kits: 'empty' };
}

// Lightweight version signatures for selective section auto-reload (Main Carousel & Runway)
router.get(
  '/sync-meta',
  asyncHandler(async (_req, res) => {
    setNoStore(res);
    const meta = await getStorefrontSyncMeta();
    return res.json(meta);
  })
);

// Single batched endpoint powering all storefront CMS sections from Neon PostgreSQL
router.get(
  '/',
  asyncHandler(async (req, res) => {
    setNoStore(res);
    const includeInactive = req.query.include_inactive === '1';
    const activeWhere = includeInactive ? '' : 'WHERE is_active = true';

    const [heroRes, runwayRes, exploreRes, testimonialsRes, faqsRes, settingsRes, versions] = await Promise.all([
      query(`SELECT * FROM hero_cards ${activeWhere} ORDER BY sort_order ASC, id ASC`),
      query(`SELECT * FROM runway_kits ${activeWhere} ORDER BY sort_order ASC, id ASC`),
      query(`SELECT * FROM explore_categories ${activeWhere} ORDER BY sort_order ASC, id ASC`),
      query(`SELECT * FROM testimonials ${activeWhere} ORDER BY sort_order ASC, id ASC`),
      query(`SELECT * FROM faqs ${activeWhere} ORDER BY sort_order ASC, id ASC`),
      query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1'),
      getStorefrontSyncMeta()
    ]);

    return res.json({
      hero_cards: heroRes.rows,
      runway_kits: runwayRes.rows,
      explore_categories: exploreRes.rows,
      testimonials: testimonialsRes.rows,
      faqs: faqsRes.rows,
      settings: settingsRes.rows[0] || null,
      versions
    });
  })
);

function getConfig(resourceName) {
  return RESOURCE_CONFIG[resourceName] || null;
}

router.get(
  '/:resource',
  asyncHandler(async (req, res) => {
    setNoStore(res);
    const cfg = getConfig(req.params.resource);
    if (!cfg) return res.status(404).json({ error: 'Unknown storefront resource.' });

    const includeInactive = req.query.include_inactive === '1';
    const where = includeInactive ? '' : 'WHERE is_active = true';
    const result = await query(`SELECT * FROM ${cfg.table} ${where} ORDER BY ${cfg.orderBy}`);
    return res.json(result.rows);
  })
);

router.post(
  '/:resource',
  requireAuth,
  asyncHandler(async (req, res) => {
    const cfg = getConfig(req.params.resource);
    if (!cfg) return res.status(404).json({ error: 'Unknown storefront resource.' });

    const body = req.body || {};
    for (const reqField of cfg.required) {
      if (!body[reqField] || !String(body[reqField]).trim()) {
        return res.status(400).json({ error: `Field "${reqField}" is required.` });
      }
    }

    const colNames = cfg.columns.map((c) => c.key);
    const placeholders = cfg.columns.map((_, i) => `$${i + 1}`);
    const values = cfg.columns.map((c) => coerceValue(c, body[c.key], body));

    const result = await query(
      `INSERT INTO ${cfg.table} (${colNames.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`,
      values
    );
    return res.status(201).json(result.rows[0]);
  })
);

router.put(
  '/:resource/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const cfg = getConfig(req.params.resource);
    if (!cfg) return res.status(404).json({ error: 'Unknown storefront resource.' });

    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid record ID.' });

    const body = req.body || {};
    const sets = [];
    const values = [];

    for (const col of cfg.columns) {
      if (body[col.key] !== undefined) {
        values.push(coerceValue(col, body[col.key], body));
        sets.push(`${col.key} = $${values.length}`);
      }
    }

    if (!sets.length) {
      return res.status(400).json({ error: 'No updatable fields provided.' });
    }

    values.push(id);
    const result = await query(
      `UPDATE ${cfg.table} SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING *`,
      values
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Record not found.' });
    }
    return res.json(result.rows[0]);
  })
);

router.delete(
  '/:resource/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const cfg = getConfig(req.params.resource);
    if (!cfg) return res.status(404).json({ error: 'Unknown storefront resource.' });

    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid record ID.' });

    const result = await query(`DELETE FROM ${cfg.table} WHERE id = $1 RETURNING id`, [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Record not found.' });
    }
    return res.json({ success: true, id: result.rows[0].id });
  })
);

export default router;
