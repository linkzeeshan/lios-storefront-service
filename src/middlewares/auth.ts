import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { unauthorized, forbidden } from '../shared/errors.js';

const claimsSchema = z.object({
  sub: z.string().uuid(),
  role: z.string().default('user'),
  vendorId: z.string().uuid().optional(),
  email: z.string().email().optional()
});

export type AuthUser = z.infer<typeof claimsSchema>;

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authenticate(required = true) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      if (!required) return next();
      return next(unauthorized('Bearer token is required.'));
    }
    try {
      const token = header.slice('Bearer '.length);
      const decoded = jwt.verify(token, env.JWT_SECRET, {
        issuer: env.JWT_ISSUER,
        audience: env.JWT_AUDIENCE
      });
      req.user = claimsSchema.parse(decoded);
      return next();
    } catch {
      return next(unauthorized('Invalid or expired token.'));
    }
  };
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden('Your role cannot access this endpoint.'));
    return next();
  };
}

export function requireVendor(req: Request) {
  if (!req.user?.vendorId) throw forbidden('Vendor account is required.');
  return req.user.vendorId;
}
