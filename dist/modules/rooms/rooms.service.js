import { eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { communityRooms, vendors } from '../../db/schema.js';
import { forbidden, notFound } from '../../shared/errors.js';
export async function getPublicRoom(slug) {
    const vendor = await db.query.vendors.findFirst({ where: eq(vendors.slug, slug) });
    if (!vendor || vendor.status !== 'active')
        throw notFound('Storefront not found.');
    if (vendor.tier !== 'brand')
        throw notFound('Room tab is available for Brand tier storefronts only.');
    const room = await db.query.communityRooms.findFirst({ where: eq(communityRooms.vendorId, vendor.id) });
    if (!room?.isActive)
        throw notFound('Room is not active.');
    return { ...room, chatProvider: 'lios_messaging_service', contentReadableByStorefrontService: false };
}
export async function getVendorRoom(vendorId) {
    return db.query.communityRooms.findFirst({ where: eq(communityRooms.vendorId, vendorId) });
}
export async function updateVendorRoom(vendorId, input) {
    const vendor = await db.query.vendors.findFirst({ where: eq(vendors.id, vendorId) });
    if (!vendor)
        throw notFound('Vendor not found.');
    if (vendor.tier !== 'brand')
        throw forbidden('Community room is available for Brand tier vendors only.');
    const [room] = await db.insert(communityRooms).values({ vendorId, name: input.name, description: input.description, accessType: input.accessType ?? 'invite_only', isActive: input.isActive ?? false, approvedDomains: input.approvedDomains ?? [] })
        .onConflictDoUpdate({ target: communityRooms.vendorId, set: { name: input.name, description: input.description, accessType: input.accessType ?? 'invite_only', isActive: input.isActive ?? false, approvedDomains: input.approvedDomains ?? [], updatedAt: new Date() } })
        .returning();
    return room;
}
