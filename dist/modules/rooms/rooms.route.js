import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole, requireVendor } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import { ok } from '../../shared/response.js';
import { getPublicRoom, getVendorRoom, updateVendorRoom } from './rooms.service.js';
export const roomsRouter = Router();
roomsRouter.get('/storefronts/:slug/room', async (req, res, next) => {
    try {
        return ok(res, await getPublicRoom(req.params.slug));
    }
    catch (e) {
        return next(e);
    }
});
roomsRouter.get('/vendor/room', authenticate(), requireRole('vendor_admin', 'lios_admin'), async (req, res, next) => {
    try {
        return ok(res, await getVendorRoom(requireVendor(req)));
    }
    catch (e) {
        return next(e);
    }
});
const body = z.object({ name: z.string().min(2).max(120), description: z.string().min(2).max(200), accessType: z.enum(['open', 'followers_only', 'invite_only']).default('invite_only'), isActive: z.boolean().default(false), approvedDomains: z.array(z.string()).default([]) });
roomsRouter.patch('/vendor/room', authenticate(), requireRole('vendor_admin', 'lios_admin'), validateBody(body), async (req, res, next) => {
    try {
        return ok(res, await updateVendorRoom(requireVendor(req), req.body));
    }
    catch (e) {
        return next(e);
    }
});
