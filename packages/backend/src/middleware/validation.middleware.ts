import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';

/**
 * Zod validation middleware factory.
 *
 * Wraps a Zod schema and validates req.body / req.query / req.params.
 * • On a ZodError  → returns a 400 ApiError with structured field-level messages.
 * • On any other unexpected error → forwards it to the global error handler.
 *
 * Bug fixed: previously `next(error)` was always called after the Zod branch,
 * causing the error handler to fire twice and producing
 * "Cannot set headers after they are sent" crashes.
 * The fix is to `return` after `next(new ApiError(...))` so Express only
 * receives one error per request.
 */
export const validate = (schema: AnyZodObject) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Map Zod issues into a human-readable array of { path, message } objects
        const errors = error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        }));
        // `return` ensures we do NOT fall through to the generic next(error) below
        return next(new ApiError(400, 'Validation failed', errors));
      }
      // Forward any unexpected (non-Zod) errors to the global error handler
      next(error);
    }
  };
};
