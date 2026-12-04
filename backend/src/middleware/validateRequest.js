import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

export function validateRequest(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(
    new ApiError(
      400,
      formattedErrors[0]?.message || 'Invalid request data',
      formattedErrors
    )
  );
}
