import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole, requireVendor } from '../../middlewares/auth.js';
import { validateBody } from '../../middlewares/validate.js';
import { created, ok } from '../../shared/response.js';
import { getParamValue } from '../../shared/params.js';
import { productCategories } from '../../shared/enums.js';
import { addProductImage, createVendorProduct, getDashboardOverview, listVendorOrders, listVendorProducts, reorderProducts, updateFulfillment, updateVendorProduct } from './vendor.service.js';
export const vendorRouter = Router();
vendorRouter.use(authenticate(), requireRole('vendor_admin', 'lios_admin'));
const productBody = z.object({
    title: z.string().min(2).max(140),
    slug: z.string().min(2).max(160).regex(/^[a-z0-9-]+$/),
    description: z.string().min(10),
    category: z.enum(productCategories),
    productType: z.string().min(2).max(50),
    priceCents: z.number().int().min(0),
    currency: z.string().length(3).default('AED'),
    originalPriceCents: z.number().int().min(0).optional(),
    actionLabel: z.string().max(40).optional(),
    badgeText: z.string().max(10).optional(),
    deliveryInfo: z.string().min(2).max(180),
    inventoryQuantity: z.number().int().min(0).optional()
});
vendorRouter.get('/dashboard/overview', async (req, res, next) => {
    try {
        return ok(res, await getDashboardOverview(requireVendor(req)));
    }
    catch (e) {
        return next(e);
    }
});
vendorRouter.get('/products', async (req, res, next) => {
    try {
        return ok(res, await listVendorProducts(requireVendor(req)));
    }
    catch (e) {
        return next(e);
    }
});
vendorRouter.post('/products', validateBody(productBody), async (req, res, next) => {
    try {
        return created(res, await createVendorProduct(requireVendor(req), req.body));
    }
    catch (e) {
        return next(e);
    }
});
vendorRouter.patch('/products/:productId', validateBody(productBody.partial()), async (req, res, next) => {
    try {
        const productId = getParamValue(req.params.productId);
        return ok(res, await updateVendorProduct(requireVendor(req), productId, req.body));
    }
    catch (e) {
        return next(e);
    }
});
const imageBody = z.object({ url: z.string().url(), mimeType: z.string().min(3).max(80), sizeBytes: z.number().int().positive(), width: z.number().int().positive().optional(), height: z.number().int().positive().optional(), altText: z.string().max(180).optional(), sortOrder: z.number().int().min(0).optional() });
vendorRouter.post('/products/:productId/images', validateBody(imageBody), async (req, res, next) => {
    try {
        const productId = getParamValue(req.params.productId);
        return created(res, await addProductImage(requireVendor(req), productId, req.body));
    }
    catch (e) {
        return next(e);
    }
});
vendorRouter.patch('/products/reorder', validateBody(z.object({ productIds: z.array(z.string().uuid()).min(1) })), async (req, res, next) => {
    try {
        return ok(res, await reorderProducts(requireVendor(req), req.body.productIds));
    }
    catch (e) {
        return next(e);
    }
});
vendorRouter.get('/orders', async (req, res, next) => {
    try {
        return ok(res, await listVendorOrders(requireVendor(req), req.query.status?.toString()));
    }
    catch (e) {
        return next(e);
    }
});
vendorRouter.patch('/orders/:orderId/fulfillment', validateBody(z.object({ fulfillmentStatus: z.string().min(2), trackingReference: z.string().max(120).optional() })), async (req, res, next) => {
    try {
        const orderId = getParamValue(req.params.orderId);
        return ok(res, await updateFulfillment(requireVendor(req), orderId, req.body));
    }
    catch (e) {
        return next(e);
    }
});
