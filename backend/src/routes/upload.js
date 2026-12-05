import express from 'express';
import path from 'path';

const router = express.Router();

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'svg']);
const MAX_BYTES = 3 * 1024 * 1024; // 3 MB safe ceiling for Vercel payload & Neon row storage

/**
 * Validates base64 image uploads and returns clean normalized Data URI for direct Neon storage.
 */
router.post('/', (req, res) => {
  const { data, filename } = req.body || {};
  if (!data || typeof data !== 'string') {
    return res.status(400).json({ error: 'No image data provided.' });
  }

  const matches = data.match(/^data:([A-Za-z0-9.+/-]+);base64,(.+)$/);
  if (!matches) {
    return res.status(400).json({ error: 'Invalid base64 image Data URI format.' });
  }

  const mime = matches[1].toLowerCase();
  const base64Body = matches[2];
  let extension = '';
  if (mime.includes('jpeg') || mime.includes('jpg')) extension = 'jpg';
  else if (mime.includes('png')) extension = 'png';
  else if (mime.includes('webp')) extension = 'webp';
  else if (mime.includes('svg')) extension = 'svg';
  else if (filename) {
    extension = path.extname(filename).toLowerCase().replace('.', '');
  }

  if (!ALLOWED_EXTENSIONS.has(extension)) {
    return res.status(400).json({
      error: `Unsupported image type "${extension || mime}". Allowed: jpg, jpeg, png, webp, svg.`
    });
  }

  const buffer = Buffer.from(base64Body, 'base64');
  if (buffer.length > MAX_BYTES) {
    return res.status(400).json({
      error: `Compressed image exceeds 3 MB limit (${(buffer.length / (1024 * 1024)).toFixed(2)} MB).`
    });
  }

  if (extension === 'svg') {
    const svgText = buffer.toString('utf8');
    if (/<script[\s\S]*?>[\s\S]*?<\/script>/i.test(svgText) || /javascript:/i.test(svgText)) {
      return res.status(400).json({ error: 'SVG files containing scripts are rejected for security.' });
    }
  }

  const cleanName = filename
    ? path.basename(filename, path.extname(filename)).replace(/[^a-zA-Z0-9-_]/g, '_')
    : 'image';

  return res.status(201).json({
    success: true,
    url: data,
    filename: `${cleanName}.${extension}`,
    size: buffer.length
  });
});

export default router;
