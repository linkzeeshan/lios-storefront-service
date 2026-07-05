import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import { ok } from '../../shared/response.js';
import { addCartItem, getCart, removeCartItem } from './cart.service.js';
export const cartRouter = Router();
cartRouter.use(authenticate());
cartRouter.get('/', async (req, res, next) => {
    try {
        return ok(res, await getCart(req.user.sub));
    }
    catch (e) {
        return next(e);
    }
});
const addBody = z.object({ productId: z.string().uuid(), quantity: z.number().int().positive().default(1) });
cartRouter.post('/items', validateBody(addBody), async (req, res, next) => {
    try {
        return ok(res, await addCartItem(req.user.sub, req.body.productId, req.body.quantity));
    }
    catch (e) {
        return next(e);
    }
});
cartRouter.delete('/items/:itemId', async (req, res, next) => {
    try {
        return ok(res, await removeCartItem(req.user.sub, req.params.itemId));
    }
    catch (e) {
        return next(e);
    }
});
