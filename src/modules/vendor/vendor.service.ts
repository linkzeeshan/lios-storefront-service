import { and, count, desc, eq, gte, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { analyticsDaily, mediaAssets, orderItems, orders, productImages, products, vendorProfiles, vendors } from '../../db/schema.js';
import { badRequest, forbidden, notFound } from '../../shared/errors.js';
import { moderateText } from '../../shared/moderation.js';
import type { ProductCategory } from '../../shared/enums.js';

export async function getVendor(vendorId: string) {
  const vendor = await db.query.vendors.findFirst({ where: eq(vendors.id, vendorId), with: { profile: true } });
  if (!vendor) throw notFound('Vendor not found.');
  return vendor;
}

export async function getDashboardOverview(vendorId: string) {
  const monthStart = new Date(); monthStart.setUTCDate(1); monthStart.setUTCHours(0,0,0,0);
  const [revenue] = await db.select({
    allTimeGross: sql<number>`coalesce(sum(${orders.grossAmountCents}),0)::int`,
    allTimeNet: sql<number>`coalesce(sum(${orders.vendorNetCents}),0)::int`
  }).from(orders).where(eq(orders.vendorId, vendorId));
  const [month] = await db.select({
    monthGross: sql<number>`coalesce(sum(${orders.grossAmountCents}),0)::int`,
    monthNet: sql<number>`coalesce(sum(${orders.vendorNetCents}),0)::int`,
    unitsSold: sql<number>`count(*)::int`
  }).from(orders).where(and(eq(orders.vendorId, vendorId), gte(orders.createdAt, monthStart)));
  const [activeListingCount] = await db.select({ total: count() }).from(products).where(and(eq(products.vendorId, vendorId), eq(products.status, 'active')));
  const [pendingOrders] = await db.select({ total: count() }).from(orders).where(and(eq(orders.vendorId, vendorId), eq(orders.status, 'paid')));
  return { revenue, month, activeListingCount: activeListingCount?.total ?? 0, pendingOrders: pendingOrders?.total ?? 0 };
}

export async function listVendorProducts(vendorId: string) {
  return db.query.products.findMany({ where: eq(products.vendorId, vendorId), orderBy: [products.sortOrder] });
}

export async function createVendorProduct(vendorId: string, input: any) {
  const vendor = await getVendor(vendorId);
  const [productCount] = await db.select({ total: count() }).from(products).where(eq(products.vendorId, vendorId));
  if (vendor.tier === 'basic' && Number(productCount?.total ?? 0) >= 20) throw forbidden('Basic tier supports up to 20 product listings.');
  const moderation = moderateText(`${input.title} ${input.description}`);
  const status = moderation.approved ? 'pending_moderation' : 'rejected';
  const [product] = await db.insert(products).values({
    vendorId,
    title: input.title,
    slug: input.slug,
    description: input.description,
    category: input.category as ProductCategory,
    productType: input.productType,
    priceCents: input.priceCents,
    currency: input.currency ?? 'AED',
    originalPriceCents: input.originalPriceCents,
    actionLabel: input.actionLabel ?? 'Add to Cart',
    badgeText: input.badgeText,
    deliveryInfo: input.deliveryInfo,
    inventoryQuantity: input.inventoryQuantity,
    status,
    moderationReason: moderation.reason
  }).returning();
  return product;
}

export async function updateVendorProduct(vendorId: string, productId: string, input: any) {
  const existing = await db.query.products.findFirst({ where: and(eq(products.id, productId), eq(products.vendorId, vendorId)) });
  if (!existing) throw notFound('Product not found.');
  const moderation = moderateText(`${input.title ?? existing.title} ${input.description ?? existing.description}`);
  const [row] = await db.update(products).set({
    ...input,
    status: moderation.approved ? 'pending_moderation' : 'rejected',
    moderationReason: moderation.reason,
    updatedAt: new Date()
  }).where(and(eq(products.id, productId), eq(products.vendorId, vendorId))).returning();
  return row;
}

export async function addProductImage(vendorId: string, productId: string, input: any) {
  const product = await db.query.products.findFirst({ where: and(eq(products.id, productId), eq(products.vendorId, vendorId)) });
  if (!product) throw notFound('Product not found.');
  const [asset] = await db.insert(mediaAssets).values({ ownerVendorId: vendorId, url: input.url, mimeType: input.mimeType, sizeBytes: input.sizeBytes, width: input.width, height: input.height }).returning();
  const [image] = await db.insert(productImages).values({ productId, mediaAssetId: asset.id, altText: input.altText ?? 'Product image', sortOrder: input.sortOrder ?? 0 }).returning();
  return { asset, image };
}

export async function reorderProducts(vendorId: string, productIds: string[]) {
  for (const [index, productId] of productIds.entries()) {
    await db.update(products).set({ sortOrder: index + 1, updatedAt: new Date() }).where(and(eq(products.id, productId), eq(products.vendorId, vendorId)));
  }
  return { updated: productIds.length };
}

export async function listVendorOrders(vendorId: string, status?: string) {
  const where = status ? and(eq(orders.vendorId, vendorId), eq(orders.status, status)) : eq(orders.vendorId, vendorId);
  return db.query.orders.findMany({ where, orderBy: [desc(orders.createdAt)], limit: 100 });
}

export async function updateFulfillment(vendorId: string, orderId: string, input: any) {
  const order = await db.query.orders.findFirst({ where: and(eq(orders.id, orderId), eq(orders.vendorId, vendorId)) });
  if (!order) throw notFound('Order not found.');
  await db.update(orderItems).set({ fulfillmentStatus: input.fulfillmentStatus, trackingReference: input.trackingReference }).where(eq(orderItems.orderId, orderId));
  return { orderId, fulfillmentStatus: input.fulfillmentStatus };
}

export async function patchPayoutDestination(_vendorId: string, _input: any) {
  throw badRequest('Payout destination encryption/payment provider vault integration is not enabled in this local build.');
}
