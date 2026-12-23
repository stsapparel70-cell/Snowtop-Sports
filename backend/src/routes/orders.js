import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, parseId } from '../utils/slug.js';
import {
  formatBackendSizeSummary,
  normalizeOrderCategory,
  parseSizeBreakdown
} from '../utils/sizing.js';
import {
  validateAddress,
  validateEmail,
  validatePersonName,
  validatePhone
} from '../utils/validation.js';
import { sendOrderAlertEmail } from '../utils/mailer.js';

const router = express.Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const result = await query('SELECT * FROM orders ORDER BY created_at DESC');
    return res.json(result.rows);
  })
);

router.get(
  '/track/:order_number',
  asyncHandler(async (req, res) => {
    const num = String(req.params.order_number || '').trim().toUpperCase();
    const emailFilter = String(req.query.email || '').trim().toLowerCase();

    let sql = 'SELECT * FROM orders WHERE UPPER(order_number) = $1';
    const params = [num];
    if (emailFilter) {
      sql += ' AND LOWER(email) = $2';
      params.push(emailFilter);
    }
    sql += ' LIMIT 1';

    const result = await query(sql, params);
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Order not found with provided reference number.' });
    }
    return res.json(result.rows[0]);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const b = req.body || {};
    const customerName = String(b.customer_name || b.fullName || b.name || '').trim();
    const email = String(b.email || '').trim();
    const phone = String(b.phone || '').trim();
    const deliveryAddress = String(b.delivery_address || b.address || '').trim();

    const firstError =
      validatePersonName(customerName, 'Full name') ||
      validateEmail(email) ||
      validatePhone(phone, { required: true, label: 'Phone number' }) ||
      validateAddress(deliveryAddress);

    if (firstError) {
      return res.status(400).json({ error: firstError });
    }

    const orderNumber = String(b.order_number || '').trim() || `ST-${Math.floor(100000 + Math.random() * 900000)}`;
    const productId = parseId(b.product_id);
    const qty = Number.isFinite(Number(b.items_count ?? b.qty)) ? Math.max(1, Math.floor(Number(b.items_count ?? b.qty))) : 1;
    const total = Number.isFinite(Number(b.total)) ? Number(b.total) : 0;
    const orderCategory = normalizeOrderCategory(b.order_category);
    const { breakdown: sizeBreakdown, allocatedTotal } = parseSizeBreakdown(b.size_breakdown);

    if (allocatedTotal > 0 && allocatedTotal !== qty) {
      return res.status(400).json({
        error: `Size breakdown total (${allocatedTotal}) must match order quantity (${qty}).`
      });
    }

    const sizeSummary =
      String(b.size_summary || b.size || '').trim() ||
      formatBackendSizeSummary(orderCategory, sizeBreakdown);

    const inserted = await query(
      `INSERT INTO orders (
        order_number, customer_name, email, phone, team_name, sport,
        product_id, product_title, fabric, order_category, size_summary, size_breakdown,
        delivery_address, items_count, total, status, tracking_carrier, tracking_number,
        tracking_status_text, notes
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11, $12::jsonb,
        $13, $14, $15, 'Order Received', 'FedEx Priority Freight', '',
        'Order received at Snowtop Sports factory and queued for production.', $16
      ) RETURNING *`,
      [
        orderNumber,
        customerName,
        email,
        phone,
        String(b.team_name || '').trim(),
        String(b.sport || b.category || 'Custom Teamwear').trim(),
        productId,
        String(b.product_title || b.title || '').trim(),
        String(b.fabric || '').trim(),
        orderCategory,
        sizeSummary,
        JSON.stringify(sizeBreakdown),
        deliveryAddress,
        qty,
        total,
        String(b.notes || '').trim()
      ]
    );

    const savedOrder = inserted.rows[0];
    try {
      await sendOrderAlertEmail(savedOrder);
    } catch (mailErr) {
      console.error('Order email alert failed:', mailErr.message);
    }

    return res.status(201).json(savedOrder);
  })
);

router.patch(
  '/:id/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid order ID.' });

    const { status, tracking_carrier, tracking_number, tracking_status_text } = req.body || {};
    const updated = await query(
      `UPDATE orders
       SET status = COALESCE($1, status),
           tracking_carrier = COALESCE($2, tracking_carrier),
           tracking_number = COALESCE($3, tracking_number),
           tracking_status_text = COALESCE($4, tracking_status_text),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [
        status !== undefined ? String(status).trim() : null,
        tracking_carrier !== undefined ? String(tracking_carrier).trim() : null,
        tracking_number !== undefined ? String(tracking_number).trim() : null,
        tracking_status_text !== undefined ? String(tracking_status_text).trim() : null,
        id
      ]
    );

    if (!updated.rows.length) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    return res.json(updated.rows[0]);
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid order ID.' });

    const del = await query('DELETE FROM orders WHERE id = $1 RETURNING id', [id]);
    if (!del.rows.length) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    return res.json({ success: true, id: del.rows[0].id });
  })
);

export default router;
