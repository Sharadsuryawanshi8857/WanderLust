import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

const app = createApp();

async function startServer() {
  try {
    await connectDB();
    const server = app.listen(env.port, () => {
      console.log(`Wanderlust API server listening on http://localhost:${env.port}`);
    });

    const shutdown = (signal) => {
      console.log(`\nReceived ${signal}. Shutting down gracefully...`);
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start Wanderlust backend:', err.message);
    console.error(
      'Check that MongoDB is running and MONGODB_URI is set properly in backend/.env'
    );
    process.exit(1);
  }
}

startServer();
