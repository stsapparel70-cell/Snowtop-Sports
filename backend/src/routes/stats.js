import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/slug.js';

const router = express.Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const [products, categories, subcategories, inquiries, newInquiries, orders, artwork] = await Promise.all([
      query('SELECT COUNT(*)::int AS count FROM products WHERE is_active = true'),
      query('SELECT COUNT(*)::int AS count FROM categories WHERE is_active = true'),
      query('SELECT COUNT(*)::int AS count FROM subcategories WHERE is_active = true'),
      query('SELECT COUNT(*)::int AS count FROM inquiries'),
      query("SELECT COUNT(*)::int AS count FROM inquiries WHERE status = 'new'"),
      query('SELECT COUNT(*)::int AS count FROM orders'),
      query('SELECT COUNT(*)::int AS count FROM artwork_requests')
    ]);

    return res.json({
      totalProducts: products.rows[0].count,
      activeCategories: categories.rows[0].count,
      activeSubcategories: subcategories.rows[0].count,
      totalInquiries: inquiries.rows[0].count,
      newInquiries: newInquiries.rows[0].count,
      totalOrders: orders.rows[0].count,
      totalArtworkRequests: artwork.rows[0].count,
      systemHealth: 'Neon Live'
    });
  })
);

export default router;
