import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDatabase();
  const server = app.listen(PORT, () => {
    console.log(`[Server] Atelier Textiles API listening on http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[Server] Port ${PORT} is already in use. Stop the existing process on port ${PORT} or update PORT in server/.env.`
      );
      process.exit(1);
    }
    throw err;
  });
}

startServer();
