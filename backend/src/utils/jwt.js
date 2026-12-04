import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Generates a signed JWT containing the user ID and role.
 */
export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    {
      expiresIn: env.jwtExpiresIn,
    }
  );
}

/**
 * Verifies a JWT and returns its decoded payload.
 */
export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
