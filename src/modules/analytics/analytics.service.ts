import { and, eq, gte, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { analyticsDaily, orders, products, vendorFollowers } from '../../db/schema.js';

export async function getAnalyticsSummary(vendorId: string, days = 30) {
  const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const [traffic] = await db.select({
    pageViews: sql<number>`coalesce(sum(${analyticsDaily.pageViews}),0)::int`,
    uniqueVisitors: sql<number>`coalesce(sum(${analyticsDaily.uniqueVisitors}),0)::int`,
    addToCartCount: sql<number>`coalesce(sum(${analyticsDaily.addToCartCount}),0)::int`,
    checkoutCompletionCount: sql<number>`coalesce(sum(${analyticsDaily.checkoutCompletionCount}),0)::int`,
    grossRevenueCents: sql<number>`coalesce(sum(${analyticsDaily.grossRevenueCents}),0)::int`,
    commissionCents: sql<number>`coalesce(sum(${analyticsDaily.commissionCents}),0)::int`,
    netRevenueCents: sql<number>`coalesce(sum(${analyticsDaily.netRevenueCents}),0)::int`
  }).from(analyticsDaily).where(and(eq(analyticsDaily.vendorId, vendorId), gte(analyticsDaily.date, start)));
  const [followers] = await db.select({ total: sql<number>`count(*)::int` }).from(vendorFollowers).where(eq(vendorFollowers.vendorId, vendorId));
  const [activeProducts] = await db.select({ total: sql<number>`count(*)::int` }).from(products).where(and(eq(products.vendorId, vendorId), eq(products.status, 'active')));
  return { days, traffic, followers: followers?.total ?? 0, activeProducts: activeProducts?.total ?? 0, privacy: 'aggregate_only_no_individual_user_data' };
}
