import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../shared/errors.js';

export function notFoundHandler(req: Request, res: Response) {
  return res.status(404).json({ success: false, error: { code: 'ROUTE_NOT_FOUND', message: `${req.method} ${req.path} not found` } });
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Validation failed', details: error.flatten() } });
  }
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ success: false, error: { code: error.code, message: error.message, details: error.details } });
  }
  console.error(error);
  return res.status(500).json({ success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: 'Unexpected server error' } });
}
