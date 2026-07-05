import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { cartItems, carts, products } from '../../db/schema.js';
import { badRequest, notFound } from '../../shared/errors.js';
export async function getOrCreateCart(userId) {
    let cart = await db.query.carts.findFirst({ where: and(eq(carts.userId, userId), eq(carts.status, 'active')) });
    if (!cart) {
        [cart] = await db.insert(carts).values({ userId, status: 'active' }).returning();
    }
    return cart;
}
export async function getCart(userId) {
    const cart = await getOrCreateCart(userId);
    const items = await db.select({
        id: cartItems.id,
        productId: cartItems.productId,
        vendorId: cartItems.vendorId,
        quantity: cartItems.quantity,
        unitPriceCents: cartItems.unitPriceCents,
        productTitle: products.title,
        productCategory: products.category
    }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id)).where(eq(cartItems.cartId, cart.id));
    const totalCents = items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
    return { cart, items, totalCents };
}
export async function addCartItem(userId, productId, quantity) {
    if (quantity <= 0)
        throw badRequest('Quantity must be positive.');
    const product = await db.query.products.findFirst({ where: eq(products.id, productId) });
    if (!product || product.status !== 'active')
        throw notFound('Product not found.');
    const cart = await getOrCreateCart(userId);
    await db.insert(cartItems).values({ cartId: cart.id, productId, vendorId: product.vendorId, quantity, unitPriceCents: product.priceCents })
        .onConflictDoUpdate({ target: [cartItems.cartId, cartItems.productId], set: { quantity: sql `${cartItems.quantity} + ${quantity}` } });
    return getCart(userId);
}
export async function removeCartItem(userId, itemId) {
    const cart = await getOrCreateCart(userId);
    await db.delete(cartItems).where(and(eq(cartItems.cartId, cart.id), eq(cartItems.id, itemId)));
    return getCart(userId);
}
