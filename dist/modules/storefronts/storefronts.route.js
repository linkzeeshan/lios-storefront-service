import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.js';
import { ok, created } from '../../shared/response.js';
import { getParamValue, getUserId } from '../../shared/params.js';
import { getStorefrontBySlug, getStorefrontEvents, getStorefrontProducts, followStorefront } from './storefronts.service.js';
import { db } from '../../db/client.js';
import { storefrontReports, vendors } from '../../db/schema.js';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { notFound } from '../../shared/errors.js';
import { getProduct } from '../products/products.service.js';
export const storefrontsRouter = Router();
/**
 * @openapi
 * /api/v1/storefronts/{slug}:
 *   get:
 *     summary: Get storefront by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Storefront data
 */
storefrontsRouter.get('/:slug', authenticate(false), async (req, res, next) => {
    try {
        const slug = getParamValue(req.params.slug);
        const userId = req.user?.sub ? getUserId(req.user.sub) : undefined;
        return ok(res, await getStorefrontBySlug(slug, userId));
    }
    catch (e) {
        return next(e);
    }
});
storefrontsRouter.get('/:slug/products', async (req, res, next) => {
    try {
        const slug = getParamValue(req.params.slug);
        return ok(res, await getStorefrontProducts(slug));
    }
    catch (e) {
        return next(e);
    }
});
storefrontsRouter.get('/:slug/products/:productId', async (req, res, next) => {
    try {
        const productId = getParamValue(req.params.productId);
        return ok(res, await getProduct(productId));
    }
    catch (e) {
        return next(e);
    }
});
storefrontsRouter.get('/:slug/events', async (req, res, next) => {
    try {
        const slug = getParamValue(req.params.slug);
        return ok(res, await getStorefrontEvents(slug));
    }
    catch (e) {
        return next(e);
    }
});
storefrontsRouter.get('/:slug/about', async (req, res, next) => {
    try {
        const slug = getParamValue(req.params.slug);
        const data = await getStorefrontBySlug(slug);
        return ok(res, { profile: data.profile, stats: data.stats });
    }
    catch (e) {
        return next(e);
    }
});
storefrontsRouter.post('/:slug/follow', authenticate(), async (req, res, next) => {
    try {
        const slug = getParamValue(req.params.slug);
        const userId = getUserId(req.user?.sub);
        return created(res, await followStorefront(slug, userId));
    }
    catch (e) {
        return next(e);
    }
});
const reportBody = z.object({ category: z.string().min(2).max(80), details: z.string().max(800).optional() });
storefrontsRouter.post('/:slug/report', authenticate(), async (req, res, next) => {
    try {
        const slug = getParamValue(req.params.slug);
        const body = reportBody.parse(req.body);
        const vendor = await db.query.vendors.findFirst({ where: eq(vendors.slug, slug) });
        if (!vendor)
            throw notFound('Storefront not found.');
        const reporterUserId = getUserId(req.user?.sub);
        const [row] = await db.insert(storefrontReports).values({ vendorId: vendor.id, reporterUserId, category: body.category, details: body.details }).returning();
        return created(res, row);
    }
    catch (e) {
        return next(e);
    }
});
