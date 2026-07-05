import { Router } from 'express';
import { authenticate, requireRole, requireVendor } from '../../middlewares/auth.js';
import { ok } from '../../shared/response.js';
import { getAnalyticsSummary } from './analytics.service.js';
export const analyticsRouter = Router();
analyticsRouter.use(authenticate(), requireRole('vendor_admin', 'lios_admin'));
analyticsRouter.get('/summary', async (req, res, next) => {
    try {
        return ok(res, await getAnalyticsSummary(requireVendor(req), Number(req.query.days ?? 30)));
    }
    catch (e) {
        return next(e);
    }
});
