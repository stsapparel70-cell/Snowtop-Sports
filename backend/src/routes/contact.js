import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, parseId } from '../utils/slug.js';
import { sendContactEmails } from '../utils/mailer.js';
import {
  validateEmail,
  validateMessage,
  validatePersonName,
  validatePhone
} from '../utils/validation.js';

const router = express.Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const result = await query('SELECT * FROM inquiries ORDER BY created_at DESC');
    return res.json(result.rows);
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { type, name, email, phone, sport, qty, subject, message } = req.body || {};
    const firstError =
      validatePersonName(name, 'Full name') ||
      validateEmail(email) ||
      validatePhone(phone, { required: true, label: 'Mobile number' }) ||
      validateMessage(message, { required: true, minLength: 10, maxLength: 2000, label: 'Message' });

    if (firstError) {
      return res.status(400).json({ error: firstError });
    }

    const rawQty = Number(qty);
    const cleanQty =
      qty !== undefined && qty !== null && qty !== '' && Number.isFinite(rawQty) && rawQty > 0
        ? Math.min(100000, Math.floor(rawQty))
        : 0;
    const inserted = await query(
      `INSERT INTO inquiries (type, name, email, phone, sport, qty, subject, message, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'new')
       RETURNING *`,
      [
        String(type || 'Contact Form').trim(),
        String(name).trim(),
        String(email).trim(),
        String(phone || '').trim(),
        String(sport || '').trim(),
        cleanQty,
        String(subject || 'Team Inquiry').trim(),
        String(message || '').trim()
      ]
    );

    const savedInquiry = inserted.rows[0];
    try {
      await sendContactEmails(savedInquiry);
    } catch (mailErr) {
      console.warn('[contact] Contact inquiry email failed:', mailErr?.message || mailErr);
    }

    return res.status(201).json(savedInquiry);
  })
);

router.patch(
  '/:id/reply',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid inquiry ID.' });

    const { reply_notes } = req.body || {};
    const updated = await query(
      `UPDATE inquiries
       SET status = 'replied',
           reply_notes = $1,
           replied_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [String(reply_notes || 'Responded to customer inquiry').trim(), id]
    );

    if (!updated.rows.length) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json(updated.rows[0]);
  })
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid inquiry ID.' });

    const del = await query('DELETE FROM inquiries WHERE id = $1 RETURNING id', [id]);
    if (!del.rows.length) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    return res.json({ success: true, id: del.rows[0].id });
  })
);

export default router;
