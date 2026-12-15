import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, parseId } from '../utils/slug.js';

const router = express.Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const result = await query('SELECT * FROM artwork_requests ORDER BY created_at DESC');
    return res.json(result.rows);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const b = req.body || {};
    const customerName = String(b.customer_name || '').trim();
    const contactInfo = String(b.contact_info || '').trim();
    if (!customerName || !contactInfo) {
      return res.status(400).json({ error: 'Name and contact email/WhatsApp are required.' });
    }

    const requestNumber = `ART-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanQty = Number.isFinite(Number(b.qty)) ? Math.max(1, Number(b.qty)) : 20;
    const colorsJson = b.colors_json && typeof b.colors_json === 'object' ? b.colors_json : {};
    const sizeChartData = String(b.size_chart_data || '').trim();
    const sizeChartFilename = String(b.size_chart_filename || '').trim();

    if (sizeChartData && (!sizeChartData.startsWith('data:') || sizeChartData.length > 3.8 * 1024 * 1024)) {
      return res.status(400).json({ error: 'Uploaded size chart file is invalid or exceeds the 2.5 MB limit.' });
    }

    const inserted = await query(
      `INSERT INTO artwork_requests (
        request_number, customer_name, contact_info, product_name, qty,
        team_name, player_number, player_name, colors_json,
        logo_data, logo_filename, back_logo_data, back_logo_filename,
        size_chart_data, size_chart_filename, notes, status
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9::jsonb,
        $10, $11, $12, $13,
        $14, $15, $16, 'Designer Assigned'
      ) RETURNING *`,
      [
        requestNumber,
        customerName,
        contactInfo,
        String(b.product_name || 'Custom Uniform').trim(),
        cleanQty,
        String(b.team_name || '').trim(),
        String(b.player_number || '').trim(),
        String(b.player_name || '').trim(),
        JSON.stringify(colorsJson),
        String(b.logo_data || '').trim(),
        String(b.logo_filename || '').trim(),
        String(b.back_logo_data || '').trim(),
        String(b.back_logo_filename || '').trim(),
        sizeChartData,
        sizeChartFilename,
        String(b.notes || '').trim()
      ]
    );

    return res.status(201).json(inserted.rows[0]);
  })
);

router.patch(
  '/:id/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid artwork request ID.' });

    const { status } = req.body || {};
    if (!status || !String(status).trim()) {
      return res.status(400).json({ error: 'Status is required.' });
    }

    const updated = await query(
      'UPDATE artwork_requests SET status = $1 WHERE id = $2 RETURNING *',
      [String(status).trim(), id]
    );
    if (!updated.rows.length) {
      return res.status(404).json({ error: 'Artwork request not found.' });
    }
    return res.json(updated.rows[0]);
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid artwork request ID.' });

    const del = await query('DELETE FROM artwork_requests WHERE id = $1 RETURNING id', [id]);
    if (!del.rows.length) {
      return res.status(404).json({ error: 'Artwork request not found.' });
    }
    return res.json({ success: true, id: del.rows[0].id });
  })
);

export default router;
