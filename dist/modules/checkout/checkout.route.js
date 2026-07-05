import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.js';
import { created, ok } from '../../shared/response.js';
import { createOrder, quoteCheckout } from './checkout.service.js';
export const checkoutRouter = Router();
checkoutRouter.use(authenticate());
checkoutRouter.post('/quote', async (req, res, next) => {
    try {
        return ok(res, await quoteCheckout(req.user.sub));
    }
    catch (e) {
        return next(e);
    }
});
checkoutRouter.post('/orders', async (req, res, next) => {
    try {
        return created(res, await createOrder(req.user.sub));
    }
    catch (e) {
        return next(e);
    }
});
