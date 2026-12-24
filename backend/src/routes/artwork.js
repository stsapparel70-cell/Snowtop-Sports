import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, parseId } from '../utils/slug.js';
import { sendArtworkEmails } from '../utils/mailer.js';
import { normalizeOrderCategory, parseSizeBreakdown } from '../utils/sizing.js';
import {
  validateEmailOrPhone,
  validateMessage,
  validatePersonName,
  validateProductName,
  validateTeamName
} from '../utils/validation.js';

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
    const productName = String(b.product_name || '').trim();
    const teamName = String(b.team_name || '').trim();
    const notes = String(b.notes || '').trim();

    const firstError =
      validatePersonName(customerName, 'Full name') ||
      validateEmailOrPhone(contactInfo, 'Email or WhatsApp') ||
      validateProductName(productName || 'Custom Uniform') ||
      validateTeamName(teamName) ||
      validateMessage(notes, { required: false, maxLength: 2000, label: 'Notes' });

    if (firstError) {
      return res.status(400).json({ error: firstError });
    }

    const requestNumber = `ART-${Math.floor(1000 + Math.random() * 9000)}`;
    const cleanQty = Number.isFinite(Number(b.qty)) ? Math.max(1, Math.floor(Number(b.qty))) : 20;
    const orderCategory = normalizeOrderCategory(b.order_category);
    const { breakdown: sizeBreakdown, allocatedTotal } = parseSizeBreakdown(b.size_breakdown);

    if (allocatedTotal > 0 && allocatedTotal !== cleanQty) {
      return res.status(400).json({
        error: `Size breakdown total (${allocatedTotal}) must match quantity (${cleanQty}).`
      });
    }

    const colorsJson = b.colors_json && typeof b.colors_json === 'object' ? b.colors_json : {};
    const sizeChartData = String(b.size_chart_data || '').trim();
    const sizeChartFilename = String(b.size_chart_filename || '').trim();

    if (sizeChartData && (!sizeChartData.startsWith('data:') || sizeChartData.length > 3.8 * 1024 * 1024)) {
      return res.status(400).json({ error: 'Uploaded size chart file is invalid or exceeds the 2.5 MB limit.' });
    }

    const inserted = await query(
      `INSERT INTO artwork_requests (
        request_number, customer_name, contact_info, product_name, order_category, qty,
        size_breakdown, team_name, player_number, player_name, colors_json,
        logo_data, logo_filename, back_logo_data, back_logo_filename,
        size_chart_data, size_chart_filename, notes, status
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7::jsonb, $8, $9, $10, $11::jsonb,
        $12, $13, $14, $15,
        $16, $17, $18, 'Designer Assigned'
      ) RETURNING *`,
      [
        requestNumber,
        customerName,
        contactInfo,
        String(b.product_name || 'Custom Uniform').trim(),
        orderCategory,
        cleanQty,
        JSON.stringify(sizeBreakdown),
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

    const savedArtwork = inserted.rows[0];
    try {
      await sendArtworkEmails(savedArtwork);
    } catch (mailErr) {
      console.warn('[artwork] Artwork inquiry email failed:', mailErr?.message || mailErr);
    }

    return res.status(201).json(savedArtwork);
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
