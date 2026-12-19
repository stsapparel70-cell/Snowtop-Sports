import express from 'express';
import { pool, ensureSchema, query } from '../config/db.js';
import { requireAuth, verifyPassword } from '../middleware/auth.js';
import { asyncHandler, parseId, slugify } from '../utils/slug.js';

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const includeInactive = req.query.include_inactive === '1';
    const whereClause = includeInactive ? '' : 'WHERE c.is_active = true';

    const result = await query(
      `SELECT c.*,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', s.id,
                'category_id', s.category_id,
                'name', s.name,
                'slug', s.slug,
                'description', s.description,
                'sort_order', s.sort_order,
                'is_active', s.is_active
              )
              ORDER BY s.sort_order ASC, s.id ASC
            )
            FROM subcategories s
            WHERE s.category_id = c.id ${includeInactive ? '' : 'AND s.is_active = true'}
          ),
          '[]'::json
        ) AS subcategories,
        (
          SELECT COUNT(*)::int
          FROM products p
          WHERE p.is_active = true
            AND (p.category_id = c.id OR LOWER(p.category) = LOWER(c.name))
        ) AS product_count
       FROM categories c
       ${whereClause}
       ORDER BY c.sort_order ASC, c.id ASC`
    );

    return res.json(result.rows);
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, caption, description, image, sort_order, subcategories } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Category name is required.' });
    }

    const cleanName = String(name).trim();
    const slug = slugify(cleanName, 'cat');
    const cleanCaption = String(caption || '').trim();
    const cleanDesc = String(description || '').trim();
    const cleanImage = String(image || '').trim();
    const cleanOrder = Number.isFinite(Number(sort_order)) ? Number(sort_order) : 0;

    await ensureSchema();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const catRes = await client.query(
        `INSERT INTO categories (name, slug, caption, description, image, sort_order, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, true)
         ON CONFLICT (name) DO UPDATE
         SET caption = EXCLUDED.caption,
             description = EXCLUDED.description,
             image = CASE WHEN EXCLUDED.image <> '' THEN EXCLUDED.image ELSE categories.image END,
             sort_order = EXCLUDED.sort_order,
             is_active = true
         RETURNING *`,
        [cleanName, slug, cleanCaption, cleanDesc, cleanImage, cleanOrder]
      );

      const category = catRes.rows[0];
      if (Array.isArray(subcategories)) {
        for (let idx = 0; idx < subcategories.length; idx++) {
          const rawSub = typeof subcategories[idx] === 'string' ? subcategories[idx] : subcategories[idx]?.name;
          const subName = String(rawSub || '').trim();
          if (!subName) continue;
          await client.query(
            `INSERT INTO subcategories (category_id, name, slug, sort_order, is_active)
             VALUES ($1, $2, $3, $4, true)
             ON CONFLICT (category_id, name) DO NOTHING`,
            [category.id, subName, slugify(subName, 'sub'), idx + 1]
          );
        }
      }

      const subRes = await client.query(
        'SELECT * FROM subcategories WHERE category_id = $1 ORDER BY sort_order ASC, id ASC',
        [category.id]
      );
      await client.query('COMMIT');
      return res.status(201).json({ ...category, subcategories: subRes.rows, product_count: 0 });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid category ID.' });

    const { name, caption, description, image, sort_order, is_active } = req.body || {};
    const existingRes = await query('SELECT * FROM categories WHERE id = $1 LIMIT 1', [id]);
    if (!existingRes.rows.length) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    const existing = existingRes.rows[0];

    const cleanName = name !== undefined && String(name).trim() ? String(name).trim() : null;
    const newSlug = cleanName ? slugify(cleanName, 'cat') : null;
    const cleanCaption = caption !== undefined ? String(caption || '').trim() : null;
    const cleanDesc = description !== undefined ? String(description || '').trim() : null;
    const cleanImage = image !== undefined ? String(image || '').trim() : null;
    const cleanOrder = sort_order !== undefined ? Number(sort_order) : null;
    const cleanActive = is_active !== undefined ? Boolean(is_active) : null;

    await ensureSchema();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const updatedRes = await client.query(
        `UPDATE categories
         SET name = COALESCE($1, name),
             slug = COALESCE($2, slug),
             caption = COALESCE($3, caption),
             description = COALESCE($4, description),
             image = COALESCE($5, image),
             sort_order = COALESCE($6, sort_order),
             is_active = COALESCE($7, is_active)
         WHERE id = $8
         RETURNING *`,
        [cleanName, newSlug, cleanCaption, cleanDesc, cleanImage, cleanOrder, cleanActive, id]
      );
      const updated = updatedRes.rows[0];

      if (cleanName && cleanName.toLowerCase() !== existing.name.toLowerCase()) {
        await client.query(
          `UPDATE products
           SET category = $1, category_id = $2
           WHERE category_id = $2 OR LOWER(category) = LOWER($3)`,
          [cleanName, id, existing.name]
        );
      }

      const subRes = await client.query(
        'SELECT * FROM subcategories WHERE category_id = $1 ORDER BY sort_order ASC, id ASC',
        [id]
      );
      await client.query('COMMIT');
      return res.json({ ...updated, subcategories: subRes.rows });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid category ID.' });

    const password = String(req.body?.password || '').trim();
    if (!password) {
      return res.status(400).json({ error: 'Admin password is required to delete a category.' });
    }

    const adminRes = await query(
      'SELECT id, password_hash FROM admin_users WHERE id = $1 AND is_active = true LIMIT 1',
      [req.admin.id]
    );
    if (!adminRes.rows.length || !verifyPassword(password, adminRes.rows[0].password_hash)) {
      return res.status(401).json({ error: 'Incorrect admin password. Category was not deleted.' });
    }

    await ensureSchema();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const existingRes = await client.query('SELECT * FROM categories WHERE id = $1 LIMIT 1', [id]);
      if (!existingRes.rows.length) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Category not found.' });
      }
      const cat = existingRes.rows[0];

      const deletedProds = await client.query(
        'DELETE FROM products WHERE category_id = $1 OR LOWER(category) = LOWER($2) RETURNING id',
        [id, cat.name]
      );
      await client.query('DELETE FROM categories WHERE id = $1', [id]);
      await client.query('COMMIT');

      return res.json({
        success: true,
        message: `Deleted "${cat.name}" and ${deletedProds.rows.length} associated product(s).`,
        deletedProductsCount: deletedProds.rows.length
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

const parseSortOrder = (val) => {
  if (val === undefined || val === null || String(val).trim() === '') return null;
  const parsed = Number(val);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
};

// Subcategory CRUD endpoints
router.post(
  '/:id/subcategories',
  requireAuth,
  asyncHandler(async (req, res) => {
    const categoryId = parseId(req.params.id);
    if (!categoryId) return res.status(400).json({ error: 'Invalid category ID.' });

    const { name, description, sort_order } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Subcategory name is required.' });
    }

    await ensureSchema();
    const catCheck = await query('SELECT id FROM categories WHERE id = $1 LIMIT 1', [categoryId]);
    if (!catCheck.rows.length) {
      return res.status(404).json({ error: 'Parent category not found.' });
    }

    const cleanName = String(name).trim();
    const slug = slugify(cleanName, 'sub');
    const cleanDesc = String(description || '').trim();
    let cleanOrder = parseSortOrder(sort_order);
    if (cleanOrder === null) {
      const maxRes = await query(
        'SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM subcategories WHERE category_id = $1',
        [categoryId]
      );
      cleanOrder = Number(maxRes.rows[0]?.next_order || 1);
    }

    const result = await query(
      `INSERT INTO subcategories (category_id, name, slug, description, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (category_id, name) DO UPDATE
       SET description = EXCLUDED.description,
           sort_order = EXCLUDED.sort_order,
           is_active = true
       RETURNING *`,
      [categoryId, cleanName, slug, cleanDesc, cleanOrder]
    );

    return res.status(201).json(result.rows[0]);
  })
);

router.put(
  '/subcategories/:subId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const subId = parseId(req.params.subId);
    if (!subId) return res.status(400).json({ error: 'Invalid subcategory ID.' });

    const { name, description, sort_order, is_active } = req.body || {};
    await ensureSchema();
    const existingRes = await query('SELECT * FROM subcategories WHERE id = $1 LIMIT 1', [subId]);
    if (!existingRes.rows.length) {
      return res.status(404).json({ error: 'Subcategory not found.' });
    }
    const existing = existingRes.rows[0];

    const cleanName = name !== undefined && String(name).trim() ? String(name).trim() : null;
    const newSlug = cleanName ? slugify(cleanName, 'sub') : null;
    const cleanDesc = description !== undefined ? String(description || '').trim() : null;
    const cleanOrder = parseSortOrder(sort_order);
    const cleanActive = is_active !== undefined ? Boolean(is_active) : null;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const updatedRes = await client.query(
        `UPDATE subcategories
         SET name = COALESCE($1, name),
             slug = COALESCE($2, slug),
             description = COALESCE($3, description),
             sort_order = COALESCE($4, sort_order),
             is_active = COALESCE($5, is_active)
         WHERE id = $6
         RETURNING *`,
        [cleanName, newSlug, cleanDesc, cleanOrder, cleanActive, subId]
      );

      if (cleanName && cleanName.toLowerCase() !== existing.name.toLowerCase()) {
        await client.query(
          `UPDATE products
           SET subcategory = $1, subcategory_id = $2
           WHERE subcategory_id = $2 OR (category_id = $3 AND LOWER(subcategory) = LOWER($4))`,
          [cleanName, subId, existing.category_id, existing.name]
        );
      }

      await client.query('COMMIT');
      return res.json(updatedRes.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

router.delete(
  '/subcategories/:subId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const subId = parseId(req.params.subId);
    if (!subId) return res.status(400).json({ error: 'Invalid subcategory ID.' });

    await ensureSchema();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const existingRes = await client.query('SELECT * FROM subcategories WHERE id = $1 LIMIT 1', [subId]);
      if (!existingRes.rows.length) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Subcategory not found.' });
      }
      const sub = existingRes.rows[0];
      await client.query(
        `UPDATE products SET subcategory_id = NULL, subcategory = '' WHERE subcategory_id = $1 OR (category_id = $2 AND LOWER(subcategory) = LOWER($3))`,
        [subId, sub.category_id, sub.name]
      );
      await client.query('DELETE FROM subcategories WHERE id = $1', [subId]);
      await client.query('COMMIT');
      return res.json({ success: true, message: `Subcategory "${sub.name}" deleted.` });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

export default router;
