import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, parseId, slugify } from '../utils/slug.js';

const router = express.Router();

const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];

function normalizeSizes(input, fallback = DEFAULT_SIZES) {
  if (!Array.isArray(input)) return fallback;
  const cleaned = [...new Set(input.map((s) => String(s || '').trim()).filter(Boolean))];
  return cleaned;
}

function formatProductRow(row) {
  return {
    ...row,
    price: Number(row.price || 0),
    show_sizes: row.show_sizes !== false,
    sizes_available: Array.isArray(row.sizes_available)
      ? row.sizes_available
      : DEFAULT_SIZES
  };
}

async function resolveCategoryRefs(categoryName, subcategoryName, categoryIdInput, subcategoryIdInput) {
  let categoryId = parseId(categoryIdInput);
  let resolvedCatName = String(categoryName || '').trim();

  if (categoryId) {
    const c = await query('SELECT id, name FROM categories WHERE id = $1 LIMIT 1', [categoryId]);
    if (c.rows.length) resolvedCatName = c.rows[0].name;
  } else if (resolvedCatName) {
    const c = await query('SELECT id, name FROM categories WHERE LOWER(name) = LOWER($1) LIMIT 1', [resolvedCatName]);
    if (c.rows.length) {
      categoryId = c.rows[0].id;
      resolvedCatName = c.rows[0].name;
    }
  }

  let subcategoryId = parseId(subcategoryIdInput);
  let resolvedSubName = String(subcategoryName || '').trim();

  if (subcategoryId) {
    const s = await query('SELECT id, name FROM subcategories WHERE id = $1 LIMIT 1', [subcategoryId]);
    if (s.rows.length) resolvedSubName = s.rows[0].name;
  } else if (resolvedSubName && categoryId) {
    const s = await query(
      'SELECT id, name FROM subcategories WHERE category_id = $1 AND LOWER(name) = LOWER($2) LIMIT 1',
      [categoryId, resolvedSubName]
    );
    if (s.rows.length) {
      subcategoryId = s.rows[0].id;
      resolvedSubName = s.rows[0].name;
    }
  }

  return { categoryId, resolvedCatName, subcategoryId, resolvedSubName };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const includeInactive = req.query.include_inactive === '1';
    const onlyCarousel = req.query.carousel === '1';
    const category = String(req.query.category || '').trim();
    const subcategory = String(req.query.subcategory || '').trim();
    const search = String(req.query.search || '').trim();

    const conditions = [];
    const params = [];

    if (!includeInactive) {
      conditions.push('is_active = true');
    }
    if (onlyCarousel) {
      conditions.push('show_in_carousel = true');
    }
    if (category && !['all', 'all sports', 'all categories'].includes(category.toLowerCase())) {
      params.push(category);
      conditions.push(`LOWER(category) = LOWER($${params.length})`);
    }
    if (subcategory && subcategory.toLowerCase() !== 'all') {
      params.push(subcategory);
      conditions.push(`LOWER(subcategory) = LOWER($${params.length})`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(
        `(name ILIKE $${params.length} OR category ILIKE $${params.length} OR subcategory ILIKE $${params.length} OR sku ILIKE $${params.length})`
      );
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT * FROM products ${where} ORDER BY sort_order ASC, id DESC`,
      params
    );

    return res.json(result.rows.map(formatProductRow));
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid product ID.' });

    const result = await query('SELECT * FROM products WHERE id = $1 LIMIT 1', [id]);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json(formatProductRow(result.rows[0]));
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const {
      name,
      sku,
      category_id,
      subcategory_id,
      category,
      subcategory,
      badge,
      price,
      image,
      back_image,
      sleeve,
      fit,
      fabric,
      color,
      description,
      sizes_available,
      show_sizes,
      show_in_carousel,
      sort_order
    } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Product name is required.' });
    }

    const refs = await resolveCategoryRefs(category, subcategory, category_id, subcategory_id);
    if (!refs.resolvedCatName) {
      return res.status(400).json({ error: 'A valid category is required.' });
    }

    const cleanName = String(name).trim();
    const cleanSku = String(sku || '').trim() || `${slugify(cleanName, 'SKU').toUpperCase().slice(0, 8)}-${Date.now().toString().slice(-4)}`;
    const cleanPrice = Number.isFinite(Number(price)) ? Number(price) : 0;
    const cleanSizes = Array.isArray(sizes_available)
      ? normalizeSizes(sizes_available, [])
      : DEFAULT_SIZES;

    const inserted = await query(
      `INSERT INTO products (
        name, sku, category_id, subcategory_id, category, subcategory,
        badge, price, image, back_image, sleeve, fit, fabric, color,
        description, sizes_available, show_sizes, show_in_carousel, sort_order, is_active
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11, $12, $13, $14,
        $15, $16::jsonb, $17, $18, $19, true
      ) RETURNING *`,
      [
        cleanName,
        cleanSku,
        refs.categoryId,
        refs.subcategoryId,
        refs.resolvedCatName,
        refs.resolvedSubName,
        String(badge || '').trim(),
        cleanPrice,
        String(image || '').trim(),
        String(back_image || '').trim(),
        String(sleeve || 'Short Sleeve').trim(),
        String(fit || 'Pro Fit').trim(),
        String(fabric || '4-Way Stretch').trim(),
        String(color || '').trim(),
        String(description || '').trim(),
        JSON.stringify(cleanSizes),
        show_sizes !== false,
        show_in_carousel !== false,
        Number.isFinite(Number(sort_order)) ? Number(sort_order) : 0
      ]
    );

    return res.status(201).json(formatProductRow(inserted.rows[0]));
  })
);

router.put(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid product ID.' });

    const existingRes = await query('SELECT * FROM products WHERE id = $1 LIMIT 1', [id]);
    if (!existingRes.rows.length) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const body = req.body || {};
    const refs = await resolveCategoryRefs(
      body.category ?? existingRes.rows[0].category,
      body.subcategory ?? existingRes.rows[0].subcategory,
      body.category_id,
      body.subcategory_id
    );

    const updated = await query(
      `UPDATE products
       SET name = COALESCE($1, name),
           sku = COALESCE($2, sku),
           category_id = $3,
           subcategory_id = $4,
           category = COALESCE($5, category),
           subcategory = COALESCE($6, subcategory),
           badge = COALESCE($7, badge),
           price = COALESCE($8, price),
           image = COALESCE($9, image),
           back_image = COALESCE($10, back_image),
           sleeve = COALESCE($11, sleeve),
           fit = COALESCE($12, fit),
           fabric = COALESCE($13, fabric),
           color = COALESCE($14, color),
           description = COALESCE($15, description),
           sizes_available = COALESCE($16::jsonb, sizes_available),
           show_sizes = COALESCE($17, show_sizes),
           show_in_carousel = COALESCE($18, show_in_carousel),
           sort_order = COALESCE($19, sort_order),
           is_active = COALESCE($20, is_active),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $21
       RETURNING *`,
      [
        body.name !== undefined ? String(body.name).trim() : null,
        body.sku !== undefined ? String(body.sku).trim() : null,
        refs.categoryId,
        refs.subcategoryId,
        refs.resolvedCatName || null,
        body.subcategory !== undefined || body.subcategory_id !== undefined ? refs.resolvedSubName : null,
        body.badge !== undefined ? String(body.badge).trim() : null,
        body.price !== undefined && body.price !== '' ? Number(body.price) : null,
        body.image !== undefined ? String(body.image).trim() : null,
        body.back_image !== undefined ? String(body.back_image).trim() : null,
        body.sleeve !== undefined ? String(body.sleeve).trim() : null,
        body.fit !== undefined ? String(body.fit).trim() : null,
        body.fabric !== undefined ? String(body.fabric).trim() : null,
        body.color !== undefined ? String(body.color).trim() : null,
        body.description !== undefined ? String(body.description).trim() : null,
        Array.isArray(body.sizes_available) ? JSON.stringify(normalizeSizes(body.sizes_available, [])) : null,
        body.show_sizes !== undefined ? Boolean(body.show_sizes) : null,
        body.show_in_carousel !== undefined ? Boolean(body.show_in_carousel) : null,
        body.sort_order !== undefined ? Number(body.sort_order) : null,
        body.is_active !== undefined ? Boolean(body.is_active) : null,
        id
      ]
    );

    return res.json(formatProductRow(updated.rows[0]));
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid product ID.' });

    const del = await query('DELETE FROM products WHERE id = $1 RETURNING id, name', [id]);
    if (!del.rows.length) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json({ success: true, message: `Deleted "${del.rows[0].name}".` });
  })
);

export default router;
