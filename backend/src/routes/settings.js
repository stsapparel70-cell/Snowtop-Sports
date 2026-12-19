import express from 'express';
import { query } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/slug.js';

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    const result = await query('SELECT * FROM site_settings WHERE id = 1 LIMIT 1');
    return res.json(result.rows[0] || {});
  })
);

router.put(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const b = req.body || {};

    if (b.email !== undefined) {
      const emailStr = String(b.email).trim();
      if (emailStr && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr)) {
        return res.status(400).json({ success: false, error: 'A valid official contact email is required.' });
      }
    }
    if (b.phone !== undefined) {
      const phoneStr = String(b.phone).trim();
      if (phoneStr) {
        const digits = phoneStr.replace(/[^\d]/g, '');
        if (digits.length < 7 || digits.length > 18) {
          return res.status(400).json({ success: false, error: 'Phone must contain 7 to 18 digits.' });
        }
      }
    }
    if (b.whatsapp !== undefined) {
      const waStr = String(b.whatsapp).trim();
      if (waStr) {
        const digits = waStr.replace(/[^\d]/g, '');
        if (digits.length < 7 || digits.length > 18) {
          return res.status(400).json({ success: false, error: 'WhatsApp number must contain 7 to 18 digits.' });
        }
      }
    }

    const updated = await query(
      `INSERT INTO site_settings (
         id, site_name, phone, whatsapp, email, address, worldwide_shipping,
         working_hours_weekday, working_hours_weekend, support_hours, dispatch_info,
         about_text, turnaround_badge, factory_badge, proofs_badge, min_order_badge, copyright_text,
         about_banner_img, about_step1_img, about_step2_img, about_step3_img, about_step4_img,
         facebook_url, instagram_url, threads_url
       ) VALUES (
         1, COALESCE($1, 'Snowtop Sports'), COALESCE($2, ''), COALESCE($3, ''), COALESCE($4, ''),
         COALESCE($5, ''), COALESCE($6, ''), COALESCE($7, ''), COALESCE($8, ''), COALESCE($9, ''),
         COALESCE($10, ''), COALESCE($11, ''), COALESCE($12, ''), COALESCE($13, ''), COALESCE($14, ''),
         COALESCE($15, ''), COALESCE($16, ''), COALESCE($17, ''), COALESCE($18, ''), COALESCE($19, ''),
         COALESCE($20, ''), COALESCE($21, ''), COALESCE($22, ''), COALESCE($23, ''), COALESCE($24, '')
       )
       ON CONFLICT (id) DO UPDATE SET
         site_name = COALESCE($1, site_settings.site_name),
         phone = COALESCE($2, site_settings.phone),
         whatsapp = COALESCE($3, site_settings.whatsapp),
         email = COALESCE($4, site_settings.email),
         address = COALESCE($5, site_settings.address),
         worldwide_shipping = COALESCE($6, site_settings.worldwide_shipping),
         working_hours_weekday = COALESCE($7, site_settings.working_hours_weekday),
         working_hours_weekend = COALESCE($8, site_settings.working_hours_weekend),
         support_hours = COALESCE($9, site_settings.support_hours),
         dispatch_info = COALESCE($10, site_settings.dispatch_info),
         about_text = COALESCE($11, site_settings.about_text),
         turnaround_badge = COALESCE($12, site_settings.turnaround_badge),
         factory_badge = COALESCE($13, site_settings.factory_badge),
         proofs_badge = COALESCE($14, site_settings.proofs_badge),
         min_order_badge = COALESCE($15, site_settings.min_order_badge),
         copyright_text = COALESCE($16, site_settings.copyright_text),
         about_banner_img = COALESCE($17, site_settings.about_banner_img),
         about_step1_img = COALESCE($18, site_settings.about_step1_img),
         about_step2_img = COALESCE($19, site_settings.about_step2_img),
         about_step3_img = COALESCE($20, site_settings.about_step3_img),
         about_step4_img = COALESCE($21, site_settings.about_step4_img),
         facebook_url = COALESCE($22, site_settings.facebook_url),
         instagram_url = COALESCE($23, site_settings.instagram_url),
         threads_url = COALESCE($24, site_settings.threads_url),
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        b.site_name ?? null,
        b.phone ?? null,
        b.whatsapp ?? null,
        b.email ?? null,
        b.address ?? null,
        b.worldwide_shipping ?? null,
        b.working_hours_weekday ?? null,
        b.working_hours_weekend ?? null,
        b.support_hours ?? null,
        b.dispatch_info ?? null,
        b.about_text ?? null,
        b.turnaround_badge ?? null,
        b.factory_badge ?? null,
        b.proofs_badge ?? null,
        b.min_order_badge ?? null,
        b.copyright_text ?? null,
        b.about_banner_img ?? null,
        b.about_step1_img ?? null,
        b.about_step2_img ?? null,
        b.about_step3_img ?? null,
        b.about_step4_img ?? null,
        b.facebook_url ?? null,
        b.instagram_url ?? null,
        b.threads_url ?? null
      ]
    );

    return res.json({ success: true, settings: updated.rows[0] });
  })
);

export default router;
