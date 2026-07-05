import { Router } from 'express';
import { devTokenRouter } from './modules/auth/devToken.route.js';
import { storefrontsRouter } from './modules/storefronts/storefronts.route.js';
import { productsRouter } from './modules/products/products.route.js';
import { cartRouter } from './modules/cart/cart.route.js';
import { checkoutRouter } from './modules/checkout/checkout.route.js';
import { vendorRouter } from './modules/vendor/vendor.route.js';
import { announcementsRouter } from './modules/announcements/announcements.route.js';
import { eventsRouter } from './modules/events/events.route.js';
import { analyticsRouter } from './modules/analytics/analytics.route.js';
import { roomsRouter } from './modules/rooms/rooms.route.js';

export const router = Router();

router.use('/dev', devTokenRouter);
router.use('/storefronts', storefrontsRouter);
router.use('/products', productsRouter);
router.use('/cart', cartRouter);
router.use('/checkout', checkoutRouter);
router.use('/vendor', vendorRouter);
router.use('/vendor/announcements', announcementsRouter);
router.use('/vendor/analytics', analyticsRouter);
router.use(eventsRouter);
router.use(roomsRouter);
