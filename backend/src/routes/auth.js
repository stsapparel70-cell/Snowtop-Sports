import express from 'express';
import { query } from '../config/db.js';
import {
  createToken,
  extractBearerToken,
  hashPassword,
  requireAuth,
  verifyPassword,
  verifyToken
} from '../middleware/auth.js';
import { asyncHandler } from '../utils/slug.js';

const router = express.Router();

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, username, password } = req.body || {};
    const loginIdentifier = String(email || username || '').trim().toLowerCase();
    const loginPassword = String(password || '').trim();

    if (!loginIdentifier || !loginPassword) {
      return res.status(400).json({ success: false, error: 'Email or username and password are required.' });
    }

    const result = await query(
      `SELECT id, username, email, password_hash, role, is_active
       FROM admin_users
       WHERE (LOWER(email) = $1 OR LOWER(username) = $1) AND is_active = true
       LIMIT 1`,
      [loginIdentifier]
    );

    if (!result.rows.length || !verifyPassword(loginPassword, result.rows[0].password_hash)) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials. Please enter valid admin email and password.'
      });
    }

    const user = result.rows[0];
    const admin = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
    const token = createToken(admin);

    return res.json({
      success: true,
      message: 'Login successful. Welcome back, Admin!',
      token,
      admin
    });
  })
);

router.get(['/verify', '/me'], (req, res, next) => {
  try {
    const token = extractBearerToken(req);
    const payload = verifyToken(token);
    if (!payload) {
      return res.status(401).json({ valid: false, error: 'Session expired or invalid token.' });
    }

    const admin = {
      id: payload.id,
      username: payload.username,
      email: payload.email,
      role: payload.role
    };
    return res.json({ valid: true, admin, user: admin });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/change-password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { current_password, new_password } = req.body || {};
    const currPass = String(current_password || '').trim();
    const newPass = String(new_password || '').trim();

    if (!currPass || !newPass) {
      return res.status(400).json({ success: false, error: 'Current password and new password are required.' });
    }
    if (newPass.length < 8) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters long.' });
    }

    const q = await query('SELECT id, password_hash FROM admin_users WHERE id = $1 AND is_active = true LIMIT 1', [req.admin.id]);
    if (!q.rows.length) {
      return res.status(404).json({ success: false, error: 'Admin account not found.' });
    }

    if (!verifyPassword(currPass, q.rows[0].password_hash)) {
      return res.status(401).json({ success: false, error: 'Current password is incorrect.' });
    }

    const newHash = hashPassword(newPass);
    await query('UPDATE admin_users SET password_hash = $1 WHERE id = $2', [newHash, req.admin.id]);

    return res.json({
      success: true,
      message: 'Password updated successfully.'
    });
  })
);

router.post('/logout', (_req, res) => {
  return res.json({ success: true, message: 'Logged out successfully.' });
});

export default router;
