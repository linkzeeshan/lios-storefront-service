import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { badRequest } from '../../shared/errors.js';
import { ok } from '../../shared/response.js';
export const devTokenRouter = Router();
const tokenBody = z.object({
    userId: z.string().uuid(),
    role: z.enum(['user', 'vendor_admin', 'lios_admin', 'hr_super_admin', 'employee_admin']).default('user'),
    vendorId: z.string().uuid().optional(),
    email: z.string().email().optional()
});
devTokenRouter.post('/token', (req, res, next) => {
    try {
        if (env.NODE_ENV === 'production')
            throw badRequest('Dev token endpoint is disabled in production.');
        const body = tokenBody.parse(req.body);
        const token = jwt.sign({ sub: body.userId, role: body.role, vendorId: body.vendorId, email: body.email }, env.JWT_SECRET, { issuer: env.JWT_ISSUER, audience: env.JWT_AUDIENCE, expiresIn: '8h' });
        return ok(res, { token, tokenType: 'Bearer', expiresIn: '8h' });
    }
    catch (error) {
        return next(error);
    }
});
