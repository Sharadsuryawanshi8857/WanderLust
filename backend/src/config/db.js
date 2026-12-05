import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

let cachedConnectionPromise = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedConnectionPromise) {
    return cachedConnectionPromise;
  }

  mongoose.set('strictQuery', true);

  cachedConnectionPromise = (async () => {
    try {
      const conn = await mongoose.connect(env.mongodbUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    } catch (err) {
      // Some local Windows/ISP DNS resolvers refuse SRV lookups needed by mongodb+srv://
      const isSrvLookupFailure =
        env.mongodbUri.startsWith('mongodb+srv://') &&
        /querySrv|ECONNREFUSED|ESERVFAIL/i.test(err.message);

      if (!isSrvLookupFailure) {
        cachedConnectionPromise = null;
        throw err;
      }

      dns.setServers(['8.8.8.8', '1.1.1.1']);
      try {
        const conn = await mongoose.connect(env.mongodbUri, {
          serverSelectionTimeoutMS: 8000,
        });
        console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      } catch (retryErr) {
        cachedConnectionPromise = null;
        throw retryErr;
      }
    }
  })();

  return cachedConnectionPromise;
}

export function getDbState() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
