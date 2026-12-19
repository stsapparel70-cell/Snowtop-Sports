import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { checkHealth, getLastError } from './config/db.js';
import authRoute from './routes/auth.js';
import categoriesRoute from './routes/categories.js';
import productsRoute from './routes/products.js';
import storefrontRoute from './routes/storefront.js';
import ordersRoute from './routes/orders.js';
import contactRoute from './routes/contact.js';
import artworkRoute from './routes/artwork.js';
import settingsRoute from './routes/settings.js';
import statsRoute from './routes/stats.js';
import uploadRoute from './routes/upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(cors());
app.use(express.json({ limit: '6mb' }));
app.use(express.urlencoded({ extended: true, limit: '6mb' }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  message: { success: false, error: 'Too many login attempts. Please wait 15 minutes.' }
});

const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  message: { success: false, error: 'Too many submissions. Please wait a moment.' }
});

app.get('/api/health', async (_req, res) => {
  const health = await checkHealth();
  res.status(health.database_connected ? 200 : 503).json({
    status: health.database_connected ? 'ok' : 'error',
    database_connected: health.database_connected,
    provider: health.provider,
    last_error: health.error || getLastError(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth/login', loginLimiter);
app.post('/api/orders', publicWriteLimiter);
app.post('/api/contact', publicWriteLimiter);
app.post('/api/artwork', publicWriteLimiter);
app.post('/api/upload', publicWriteLimiter);

app.use('/api/auth', authRoute);
app.use('/api/categories', categoriesRoute);
app.use('/api/products', productsRoute);
app.use('/api/storefront', storefrontRoute);
app.use('/api/orders', ordersRoute);
app.use('/api/contact', contactRoute);
app.use('/api/artwork', artworkRoute);
app.use('/api/settings', settingsRoute);
app.use('/api/stats', statsRoute);
app.use('/api/upload', uploadRoute);

app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, error: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('API Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'An unexpected server error occurred.'
  });
});

export default app;
