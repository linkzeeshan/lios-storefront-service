import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole, requireVendor } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import { created, ok } from '../../shared/response.js';
import { getParamValue, getUserId } from '../../shared/params.js';
import { createVendorEvent, rsvpEvent, cancelRsvp } from './events.service.js';
export const eventsRouter = Router();
const eventBody = z.object({
    title: z.string().min(2).max(140),
    description: z.string().optional(),
    eventType: z.string().min(2).max(50),
    startsAt: z.string().datetime(),
    endsAt: z.string().datetime().optional(),
    timezone: z.string().default('Asia/Dubai'),
    isPaid: z.boolean().default(false),
    priceCents: z.number().int().min(0).default(0),
    capacityLimit: z.number().int().positive().optional(),
    externalLinkEncrypted: z.string().optional()
});
eventsRouter.post('/vendor/events', authenticate(), requireRole('vendor_admin', 'lios_admin'), validateBody(eventBody), async (req, res, next) => {
    try {
        return created(res, await createVendorEvent(requireVendor(req), req.body));
    }
    catch (e) {
        return next(e);
    }
});
eventsRouter.post('/events/:eventId/rsvp', authenticate(), async (req, res, next) => {
    try {
        const eventId = getParamValue(req.params.eventId);
        const userId = getUserId(req.user?.sub);
        return ok(res, await rsvpEvent(eventId, userId));
    }
    catch (e) {
        return next(e);
    }
});
eventsRouter.delete('/events/:eventId/rsvp', authenticate(), async (req, res, next) => {
    try {
        const eventId = getParamValue(req.params.eventId);
        const userId = getUserId(req.user?.sub);
        return ok(res, await cancelRsvp(eventId, userId));
    }
    catch (e) {
        return next(e);
    }
});
