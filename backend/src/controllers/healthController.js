import { getDbState } from '../config/db.js';
import { env } from '../config/env.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function getHealthStatus(_req, res) {
  sendSuccess(res, {
    message: 'Wanderlust API is running',
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      database: getDbState(),
      timestamp: new Date().toISOString(),
    },
  });
}
