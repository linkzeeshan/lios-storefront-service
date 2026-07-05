import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { env } from '../../config/env.js';
import { db } from '../../db/client.js';
import { carts, orderItems, orders } from '../../db/schema.js';
import { badRequest } from '../../shared/errors.js';
import { calculateCommission } from '../../shared/commission.js';
import { getCart } from '../cart/cart.service.js';
function buyerRef(userId) {
    return `BUYER-${userId.replaceAll('-', '').slice(0, 10).toUpperCase()}`;
}
export async function quoteCheckout(userId) {
    const cart = await getCart(userId);
    if (!cart.items.length)
        throw badRequest('Cart is empty.');
    const lines = cart.items.map(item => {
        const grossAmountCents = item.unitPriceCents * item.quantity;
        const commission = calculateCommission(item.productCategory, grossAmountCents);
        return { ...item, grossAmountCents, ...commission };
    });
    return {
        currency: 'AED',
        grossAmountCents: lines.reduce((s, x) => s + x.grossAmountCents, 0),
        commissionCents: lines.reduce((s, x) => s + x.commissionCents, 0),
        vendorNetCents: lines.reduce((s, x) => s + x.vendorNetCents, 0),
        lines,
        paymentProvider: env.PAYMENT_PROVIDER,
        paymentReady: env.ENABLE_MOCK_CHECKOUT || env.PAYMENT_PROVIDER !== 'mock'
    };
}
export async function createOrder(userId) {
    if (!env.ENABLE_MOCK_CHECKOUT && env.PAYMENT_PROVIDER === 'mock') {
        throw badRequest('Checkout is disabled until a real payment provider is configured.');
    }
    const quote = await quoteCheckout(userId);
    const cart = await getCart(userId);
    const vendorId = cart.items[0]?.vendorId;
    if (!vendorId)
        throw badRequest('Cart is empty.');
    const mixedVendor = cart.items.some(i => i.vendorId !== vendorId);
    if (mixedVendor)
        throw badRequest('Checkout supports one storefront per order. Split cart by vendor first.');
    const [order] = await db.insert(orders).values({
        orderNumber: `LS-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`,
        buyerUserId: userId,
        buyerReference: buyerRef(userId),
        vendorId,
        status: 'paid',
        paymentStatus: 'paid',
        grossAmountCents: quote.grossAmountCents,
        commissionCents: quote.commissionCents,
        vendorNetCents: quote.vendorNetCents,
        paymentProvider: env.PAYMENT_PROVIDER,
        paymentReference: `mock_${randomUUID()}`,
        completedAt: new Date()
    }).returning();
    for (const line of quote.lines) {
        await db.insert(orderItems).values({
            orderId: order.id,
            productId: line.productId,
            productTitleSnapshot: line.productTitle,
            productCategorySnapshot: line.productCategory,
            quantity: line.quantity,
            unitPriceCents: line.unitPriceCents,
            grossAmountCents: line.grossAmountCents,
            commissionRate: line.commissionRate,
            commissionCents: line.commissionCents,
            vendorNetCents: line.vendorNetCents,
            fulfillmentStatus: line.productCategory === 'digital_products' ? 'digital_delivered' : 'pending'
        });
    }
    await db.update(carts).set({ status: 'checked_out', updatedAt: new Date() }).where(eq(carts.id, cart.cart.id));
    return { order, quote };
}
