import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole, requireVendor } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import { created, ok } from '../../shared/response.js';
import { createAnnouncement, listAnnouncements } from './announcements.service.js';
export const announcementsRouter = Router();
announcementsRouter.use(authenticate(), requireRole('vendor_admin', 'lios_admin'));
const body = z.object({ title: z.string().min(2).max(80), body: z.string().min(2).max(500), scheduledAt: z.string().datetime().optional(), imageMediaId: z.string().uuid().optional() });
announcementsRouter.post('/', validateBody(body), async (req, res, next) => {
    try {
        return created(res, await createAnnouncement(requireVendor(req), req.body));
    }
    catch (e) {
        return next(e);
    }
});
announcementsRouter.get('/', async (req, res, next) => {
    try {
        return ok(res, await listAnnouncements(requireVendor(req)));
    }
    catch (e) {
        return next(e);
    }
});
