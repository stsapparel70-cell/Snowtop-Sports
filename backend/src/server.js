import app from './app.js';
import { ensureSchema } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await ensureSchema();
    console.log('Connected to Neon PostgreSQL & verified schema.');
  } catch (err) {
    console.error('Neon DB initialization error:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`Snowtop Sports API running on http://localhost:${PORT}`);
  });
}

startServer();
