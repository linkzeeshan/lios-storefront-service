export const vendorTiers = ['basic', 'pro', 'brand'] as const;
export type VendorTier = typeof vendorTiers[number];

export const vendorStatuses = ['draft', 'pending_review', 'active', 'suspended', 'rejected'] as const;
export type VendorStatus = typeof vendorStatuses[number];

export const productCategories = ['physical_goods', 'digital_products', 'courses', 'live_sessions', 'community_room_passes', 'calendar_events'] as const;
export type ProductCategory = typeof productCategories[number];

export const productStatuses = ['draft', 'pending_moderation', 'active', 'rejected', 'archived'] as const;
export type ProductStatus = typeof productStatuses[number];

export const orderStatuses = ['pending_payment', 'paid', 'fulfilled', 'completed', 'refunded', 'cancelled'] as const;
export type OrderStatus = typeof orderStatuses[number];

export const fulfillmentStatuses = ['not_required', 'pending', 'digital_delivered', 'shipped', 'completed'] as const;
export type FulfillmentStatus = typeof fulfillmentStatuses[number];

export const announcementStatuses = ['draft', 'scheduled', 'published', 'blocked'] as const;
export type AnnouncementStatus = typeof announcementStatuses[number];

export const eventStatuses = ['draft', 'published', 'cancelled', 'completed'] as const;
export type EventStatus = typeof eventStatuses[number];

export const roomAccessTypes = ['open', 'followers_only', 'invite_only'] as const;
export type RoomAccessType = typeof roomAccessTypes[number];

export const roomMemberRoles = ['lios_admin', 'hr_super_admin', 'employee_admin', 'member'] as const;
export type RoomMemberRole = typeof roomMemberRoles[number];
