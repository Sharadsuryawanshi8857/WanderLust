import { User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Authenticates requests carrying a Bearer JWT in the Authorization header.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    throw new ApiError(401, 'Authentication required. Please log in.');
  }

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.sub);

  if (!user) {
    throw new ApiError(401, 'The account for this token no longer exists.');
  }

  req.user = user;
  next();
});

/**
 * Restricts route access to users matching one of the allowed roles.
 */
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access denied. Required role: ${allowedRoles.join(' or ')}.`
        )
      );
    }
    return next();
  };
}
