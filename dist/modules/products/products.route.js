import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import { ok, created } from '../../shared/response.js';
import { getParamValue, getUserId } from '../../shared/params.js';
import { createReview, getProduct, setWishlist } from './products.service.js';
export const productsRouter = Router();
productsRouter.get('/:productId', async (req, res, next) => {
    try {
        return ok(res, await getProduct(req.params.productId));
    }
    catch (e) {
        return next(e);
    }
});
productsRouter.post('/:productId/wishlist', authenticate(), async (req, res, next) => {
    try {
        const productId = getParamValue(req.params.productId);
        const userId = getUserId(req.user?.sub);
        return ok(res, await setWishlist(productId, userId, true));
    }
    catch (e) {
        return next(e);
    }
});
productsRouter.delete('/:productId/wishlist', authenticate(), async (req, res, next) => {
    try {
        const productId = getParamValue(req.params.productId);
        const userId = getUserId(req.user?.sub);
        return ok(res, await setWishlist(productId, userId, false));
    }
    catch (e) {
        return next(e);
    }
});
const reviewBody = z.object({ rating: z.number().int().min(1).max(5), text: z.string().min(2).max(500), reviewerUsername: z.string().min(2).max(80) });
productsRouter.post('/:productId/reviews', authenticate(), validateBody(reviewBody), async (req, res, next) => {
    try {
        const productId = getParamValue(req.params.productId);
        const userId = getUserId(req.user?.sub);
        return created(res, await createReview(productId, userId, req.body));
    }
    catch (e) {
        return next(e);
    }
});
