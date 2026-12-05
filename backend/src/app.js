import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { handleStripeWebhook } from './controllers/paymentController.js';
import apiRoutes from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiters.js';
import { sanitizeRequest } from './middleware/sanitize.js';

function getAllowedOrigins() {
  const configured = env.clientUrl
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (env.nodeEnv === 'development') {
    return [
      ...new Set([
        ...configured,
        'http://localhost:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5173',
      ]),
    ];
  }

  return configured;
}

async function ensureDatabaseConnection(req, _res, next) {
  if (env.nodeEnv === 'test') {
    return next();
  }

  try {
    await connectDB();
    return next();
  } catch (err) {
    // Allow health endpoint to report disconnected status cleanly
    if (req.path === '/health') {
      return next();
    }
    return next(err);
  }
}

export function createApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  // Stripe webhook requires the raw unparsed request body for signature verification
  app.post(
    '/api/v1/payments/webhook',
    express.raw({ type: 'application/json' }),
    ensureDatabaseConnection,
    handleStripeWebhook
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(sanitizeRequest);

  if (env.nodeEnv === 'development') {
    app.use(morgan('dev'));
  }

  app.get('/', (_req, res) => {
    res.json({
      name: 'Wanderlust API',
      tagline: 'Discover stays. Create memories.',
      health: '/api/v1/health',
    });
  });

  app.use('/api/v1', apiLimiter, ensureDatabaseConnection, apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
