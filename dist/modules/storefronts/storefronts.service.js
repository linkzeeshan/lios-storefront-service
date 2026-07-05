import { and, count, desc, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { announcements, communityRooms, events, products, productReviews, vendorFollowers, vendors } from '../../db/schema.js';
import { notFound } from '../../shared/errors.js';
export async function getStorefrontBySlug(slug, viewerUserId) {
    const vendor = await db.query.vendors.findFirst({
        where: and(eq(vendors.slug, slug), eq(vendors.status, 'active')),
        with: { profile: true }
    });
    if (!vendor)
        throw notFound('Storefront not found.');
    const [followers] = await db.select({ total: count() }).from(vendorFollowers).where(eq(vendorFollowers.vendorId, vendor.id));
    const [activeProducts] = await db.select({ total: count() }).from(products).where(and(eq(products.vendorId, vendor.id), eq(products.status, 'active')));
    const [sales] = await db.select({ total: sql `coalesce(sum(quantity),0)::int` }).from(productReviews).where(sql `false`);
    const latestAnnouncement = await db.query.announcements.findFirst({
        where: and(eq(announcements.vendorId, vendor.id), eq(announcements.status, 'published')),
        orderBy: [desc(announcements.publishedAt)],
        columns: { id: true, title: true, body: true, publishedAt: true, reachScope: true }
    });
    const room = await db.query.communityRooms.findFirst({ where: eq(communityRooms.vendorId, vendor.id) });
    return {
        id: vendor.id,
        slug: vendor.slug,
        name: vendor.displayName,
        tier: vendor.tier,
        isVerified: vendor.isVerified,
        isCorporate: vendor.isCorporate,
        profile: vendor.profile,
        stats: {
            followers: Number(followers?.total ?? 0),
            sales: Number(sales?.total ?? 0),
            rating: '0.0',
            products: Number(activeProducts?.total ?? 0)
        },
        latestAnnouncement,
        navigationTabs: ['shop', 'plans', 'events', ...(vendor.tier === 'brand' && room?.isActive ? ['room'] : []), 'about'],
        viewer: { isOwner: viewerUserId === vendor.ownerUserId }
    };
}
export async function getStorefrontProducts(slug) {
    const vendor = await db.query.vendors.findFirst({ where: and(eq(vendors.slug, slug), eq(vendors.status, 'active')) });
    if (!vendor)
        throw notFound('Storefront not found.');
    const rows = await db.query.products.findMany({
        where: and(eq(products.vendorId, vendor.id), eq(products.status, 'active')),
        orderBy: [products.sortOrder],
        with: { images: true }
    });
    const types = [...new Set(rows.map(p => p.productType))];
    const featuredDeal = rows.find(p => p.isFeaturedDeal) ?? null;
    return { filterChips: ['all', ...types], featuredDeal, products: rows };
}
export async function getStorefrontEvents(slug) {
    const vendor = await db.query.vendors.findFirst({ where: and(eq(vendors.slug, slug), eq(vendors.status, 'active')) });
    if (!vendor)
        throw notFound('Storefront not found.');
    return db.query.events.findMany({ where: and(eq(events.vendorId, vendor.id), eq(events.status, 'published')), orderBy: [events.startsAt] });
}
export async function followStorefront(slug, userId) {
    const vendor = await db.query.vendors.findFirst({ where: and(eq(vendors.slug, slug), eq(vendors.status, 'active')) });
    if (!vendor)
        throw notFound('Storefront not found.');
    await db.insert(vendorFollowers).values({ vendorId: vendor.id, userId }).onConflictDoNothing();
    return { vendorId: vendor.id, following: true };
}
