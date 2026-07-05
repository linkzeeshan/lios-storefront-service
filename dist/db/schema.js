import { pgSchema, uuid, varchar, text, timestamp, boolean, integer, numeric, jsonb, uniqueIndex, index, primaryKey } from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';
export const storefront = pgSchema('storefront');
export const vendors = storefront.table('vendors', {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerUserId: uuid('owner_user_id').notNull(),
    legalName: varchar('legal_name', { length: 180 }).notNull(),
    displayName: varchar('display_name', { length: 120 }).notNull(),
    slug: varchar('slug', { length: 140 }).notNull(),
    tier: varchar('tier', { length: 20 }).notNull().default('basic'),
    status: varchar('status', { length: 30 }).notNull().default('pending_review'),
    isVerified: boolean('is_verified').notNull().default(false),
    isCorporate: boolean('is_corporate').notNull().default(false),
    approvedAt: timestamp('approved_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({
    slugUx: uniqueIndex('ux_storefront_vendors_slug').on(t.slug),
    ownerIdx: index('ix_storefront_vendors_owner').on(t.ownerUserId),
    statusIdx: index('ix_storefront_vendors_status').on(t.status)
}));
export const vendorProfiles = storefront.table('vendor_profiles', {
    vendorId: uuid('vendor_id').primaryKey().references(() => vendors.id, { onDelete: 'cascade' }),
    bio: varchar('bio', { length: 160 }).notNull().default(''),
    about: varchar('about', { length: 500 }).notNull().default(''),
    avatarMediaId: uuid('avatar_media_id'),
    coverMediaId: uuid('cover_media_id'),
    defaultGradient: varchar('default_gradient', { length: 80 }).notNull().default('lios_blue'),
    city: varchar('city', { length: 80 }),
    country: varchar('country', { length: 80 }),
    responseTime: varchar('response_time', { length: 40 }).notNull().default('within_24_hours'),
    refundPolicy: varchar('refund_policy', { length: 300 }).notNull().default('Refunds are handled according to LIOS policy.'),
    accountManagerName: varchar('account_manager_name', { length: 120 }),
    accountManagerUserId: uuid('account_manager_user_id'),
    memberSince: timestamp('member_since', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});
export const mediaAssets = storefront.table('media_assets', {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerVendorId: uuid('owner_vendor_id').references(() => vendors.id, { onDelete: 'cascade' }),
    url: text('url').notNull(),
    mimeType: varchar('mime_type', { length: 80 }).notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width'),
    height: integer('height'),
    moderationStatus: varchar('moderation_status', { length: 30 }).notNull().default('pending_review'),
    moderationReason: text('moderation_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});
export const serviceTiers = storefront.table('service_tiers', {
    id: uuid('id').primaryKey().defaultRandom(),
    code: varchar('code', { length: 20 }).notNull(),
    name: varchar('name', { length: 50 }).notNull(),
    monthlyPriceAedCents: integer('monthly_price_aed_cents').notNull(),
    productLimit: integer('product_limit'),
    features: jsonb('features').$type().notNull().default(sql `'{}'::jsonb`),
    isActive: boolean('is_active').notNull().default(true)
}, t => ({ codeUx: uniqueIndex('ux_storefront_service_tiers_code').on(t.code) }));
export const products = storefront.table('products', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 140 }).notNull(),
    slug: varchar('slug', { length: 160 }).notNull(),
    description: text('description').notNull(),
    category: varchar('category', { length: 40 }).notNull(),
    productType: varchar('product_type', { length: 50 }).notNull(),
    status: varchar('status', { length: 30 }).notNull().default('draft'),
    priceCents: integer('price_cents').notNull(),
    currency: varchar('currency', { length: 3 }).notNull().default('AED'),
    originalPriceCents: integer('original_price_cents'),
    actionLabel: varchar('action_label', { length: 40 }).notNull().default('Add to Cart'),
    badgeText: varchar('badge_text', { length: 10 }),
    deliveryInfo: varchar('delivery_info', { length: 180 }).notNull().default('Delivered by vendor.'),
    sortOrder: integer('sort_order').notNull().default(0),
    isFeaturedDeal: boolean('is_featured_deal').notNull().default(false),
    inventoryQuantity: integer('inventory_quantity'),
    ratingAvg: numeric('rating_avg', { precision: 3, scale: 2 }).notNull().default('0'),
    reviewCount: integer('review_count').notNull().default(0),
    moderationReason: text('moderation_reason'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({
    vendorSlugUx: uniqueIndex('ux_storefront_products_vendor_slug').on(t.vendorId, t.slug),
    vendorStatusIdx: index('ix_storefront_products_vendor_status').on(t.vendorId, t.status),
    typeIdx: index('ix_storefront_products_type').on(t.vendorId, t.productType),
    sortIdx: index('ix_storefront_products_sort').on(t.vendorId, t.sortOrder)
}));
export const productImages = storefront.table('product_images', {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    mediaAssetId: uuid('media_asset_id').notNull().references(() => mediaAssets.id, { onDelete: 'restrict' }),
    altText: varchar('alt_text', { length: 180 }).notNull().default('Product image'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ productIdx: index('ix_storefront_product_images_product').on(t.productId, t.sortOrder) }));
export const planGroups = storefront.table('plan_groups', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 120 }).notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});
export const planCards = storefront.table('plan_cards', {
    id: uuid('id').primaryKey().defaultRandom(),
    groupId: uuid('group_id').notNull().references(() => planGroups.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 100 }).notNull(),
    priceLabel: varchar('price_label', { length: 80 }).notNull(),
    isMostPopular: boolean('is_most_popular').notNull().default(false),
    features: jsonb('features').$type().notNull().default(sql `'[]'::jsonb`),
    actionLabel: varchar('action_label', { length: 40 }).notNull().default('Select'),
    sortOrder: integer('sort_order').notNull().default(0)
});
export const vendorFollowers = storefront.table('vendor_followers', {
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    notificationsEnabled: boolean('notifications_enabled').notNull().default(true)
}, t => ({
    pk: primaryKey({ columns: [t.vendorId, t.userId], name: 'pk_storefront_vendor_followers' }),
    userIdx: index('ix_storefront_vendor_followers_user').on(t.userId)
}));
export const productWishlists = storefront.table('product_wishlists', {
    productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({
    pk: primaryKey({ columns: [t.productId, t.userId], name: 'pk_storefront_product_wishlists' }),
    userIdx: index('ix_storefront_product_wishlists_user').on(t.userId)
}));
export const carts = storefront.table('carts', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull(),
    status: varchar('status', { length: 20 }).notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ userStatusIdx: uniqueIndex('ux_storefront_carts_active_user').on(t.userId, t.status) }));
export const cartItems = storefront.table('cart_items', {
    id: uuid('id').primaryKey().defaultRandom(),
    cartId: uuid('cart_id').notNull().references(() => carts.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'restrict' }),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'restrict' }),
    quantity: integer('quantity').notNull().default(1),
    unitPriceCents: integer('unit_price_cents').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ cartProductUx: uniqueIndex('ux_storefront_cart_items_cart_product').on(t.cartId, t.productId) }));
export const orders = storefront.table('orders', {
    id: uuid('id').primaryKey().defaultRandom(),
    orderNumber: varchar('order_number', { length: 40 }).notNull(),
    buyerUserId: uuid('buyer_user_id').notNull(),
    buyerReference: varchar('buyer_reference', { length: 40 }).notNull(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'restrict' }),
    status: varchar('status', { length: 30 }).notNull().default('pending_payment'),
    paymentStatus: varchar('payment_status', { length: 30 }).notNull().default('pending'),
    currency: varchar('currency', { length: 3 }).notNull().default('AED'),
    grossAmountCents: integer('gross_amount_cents').notNull(),
    commissionCents: integer('commission_cents').notNull(),
    vendorNetCents: integer('vendor_net_cents').notNull(),
    paymentProvider: varchar('payment_provider', { length: 40 }).notNull().default('mock'),
    paymentReference: varchar('payment_reference', { length: 120 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true })
}, t => ({
    numberUx: uniqueIndex('ux_storefront_orders_number').on(t.orderNumber),
    vendorStatusIdx: index('ix_storefront_orders_vendor_status').on(t.vendorId, t.status),
    buyerIdx: index('ix_storefront_orders_buyer').on(t.buyerUserId)
}));
export const orderItems = storefront.table('order_items', {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'restrict' }),
    productTitleSnapshot: varchar('product_title_snapshot', { length: 160 }).notNull(),
    productCategorySnapshot: varchar('product_category_snapshot', { length: 40 }).notNull(),
    quantity: integer('quantity').notNull(),
    unitPriceCents: integer('unit_price_cents').notNull(),
    grossAmountCents: integer('gross_amount_cents').notNull(),
    commissionRate: numeric('commission_rate', { precision: 5, scale: 3 }).notNull(),
    commissionCents: integer('commission_cents').notNull(),
    vendorNetCents: integer('vendor_net_cents').notNull(),
    fulfillmentStatus: varchar('fulfillment_status', { length: 30 }).notNull().default('pending'),
    trackingReference: varchar('tracking_reference', { length: 120 })
}, t => ({ orderIdx: index('ix_storefront_order_items_order').on(t.orderId) }));
export const productReviews = storefront.table('product_reviews', {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    orderItemId: uuid('order_item_id').references(() => orderItems.id, { onDelete: 'set null' }),
    reviewerUserId: uuid('reviewer_user_id').notNull(),
    reviewerUsernameSnapshot: varchar('reviewer_username_snapshot', { length: 80 }).notNull(),
    rating: integer('rating').notNull(),
    text: varchar('text', { length: 500 }).notNull(),
    vendorResponse: varchar('vendor_response', { length: 500 }),
    isVerifiedPurchase: boolean('is_verified_purchase').notNull().default(true),
    status: varchar('status', { length: 30 }).notNull().default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ productIdx: index('ix_storefront_reviews_product').on(t.productId) }));
export const announcements = storefront.table('announcements', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 80 }).notNull(),
    body: varchar('body', { length: 500 }).notNull(),
    imageMediaId: uuid('image_media_id').references(() => mediaAssets.id, { onDelete: 'set null' }),
    status: varchar('status', { length: 30 }).notNull().default('published'),
    reachScope: varchar('reach_scope', { length: 40 }).notNull().default('followers_only'),
    scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    exploreExpiresAt: timestamp('explore_expires_at', { withTimezone: true }),
    openRate: numeric('open_rate', { precision: 5, scale: 2 }).notNull().default('0'),
    reachCount: integer('reach_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ vendorPublishedIdx: index('ix_storefront_announcements_vendor_published').on(t.vendorId, t.publishedAt) }));
export const events = storefront.table('events', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 140 }).notNull(),
    description: text('description'),
    eventType: varchar('event_type', { length: 50 }).notNull(),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }),
    timezone: varchar('timezone', { length: 60 }).notNull().default('Asia/Dubai'),
    isPaid: boolean('is_paid').notNull().default(false),
    priceCents: integer('price_cents').notNull().default(0),
    capacityLimit: integer('capacity_limit'),
    attendeeCount: integer('attendee_count').notNull().default(0),
    externalLinkEncrypted: text('external_link_encrypted'),
    status: varchar('status', { length: 30 }).notNull().default('published'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ vendorStartIdx: index('ix_storefront_events_vendor_start').on(t.vendorId, t.startsAt) }));
export const eventRsvps = storefront.table('event_rsvps', {
    eventId: uuid('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull(),
    status: varchar('status', { length: 30 }).notNull().default('confirmed'),
    orderId: uuid('order_id').references(() => orders.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ pk: primaryKey({ columns: [t.eventId, t.userId], name: 'pk_storefront_event_rsvps' }) }));
export const communityRooms = storefront.table('community_rooms', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    messagingRoomId: uuid('messaging_room_id'),
    name: varchar('name', { length: 120 }).notNull(),
    description: varchar('description', { length: 200 }).notNull(),
    accessType: varchar('access_type', { length: 30 }).notNull().default('invite_only'),
    isActive: boolean('is_active').notNull().default(false),
    memberCount: integer('member_count').notNull().default(0),
    approvedDomains: jsonb('approved_domains').$type().notNull().default(sql `'[]'::jsonb`),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ vendorUx: uniqueIndex('ux_storefront_community_rooms_vendor').on(t.vendorId) }));
export const roomMembers = storefront.table('room_members', {
    roomId: uuid('room_id').notNull().references(() => communityRooms.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull(),
    role: varchar('role', { length: 30 }).notNull().default('member'),
    status: varchar('status', { length: 30 }).notNull().default('active'),
    invitedByUserId: uuid('invited_by_user_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ pk: primaryKey({ columns: [t.roomId, t.userId], name: 'pk_storefront_room_members' }) }));
export const payoutDestinations = storefront.table('payout_destinations', {
    vendorId: uuid('vendor_id').primaryKey().references(() => vendors.id, { onDelete: 'cascade' }),
    destinationType: varchar('destination_type', { length: 40 }).notNull().default('bank_account'),
    maskedAccount: varchar('masked_account', { length: 80 }).notNull(),
    encryptedPayload: text('encrypted_payload').notNull(),
    status: varchar('status', { length: 30 }).notNull().default('pending_verification'),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});
export const payouts = storefront.table('payouts', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'restrict' }),
    periodStart: timestamp('period_start', { withTimezone: true }).notNull(),
    periodEnd: timestamp('period_end', { withTimezone: true }).notNull(),
    grossCents: integer('gross_cents').notNull(),
    commissionCents: integer('commission_cents').notNull(),
    netCents: integer('net_cents').notNull(),
    status: varchar('status', { length: 30 }).notNull().default('scheduled'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}, t => ({ vendorPeriodIdx: index('ix_storefront_payouts_vendor_period').on(t.vendorId, t.periodStart) }));
export const analyticsDaily = storefront.table('analytics_daily', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    date: timestamp('date', { withTimezone: true }).notNull(),
    pageViews: integer('page_views').notNull().default(0),
    uniqueVisitors: integer('unique_visitors').notNull().default(0),
    addToCartCount: integer('add_to_cart_count').notNull().default(0),
    checkoutCompletionCount: integer('checkout_completion_count').notNull().default(0),
    grossRevenueCents: integer('gross_revenue_cents').notNull().default(0),
    commissionCents: integer('commission_cents').notNull().default(0),
    netRevenueCents: integer('net_revenue_cents').notNull().default(0),
    audienceAggregate: jsonb('audience_aggregate').$type().notNull().default(sql `'{}'::jsonb`)
}, t => ({ vendorDateUx: uniqueIndex('ux_storefront_analytics_daily_vendor_date').on(t.vendorId, t.date) }));
export const moderationCases = storefront.table('moderation_cases', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').references(() => vendors.id, { onDelete: 'set null' }),
    entityType: varchar('entity_type', { length: 40 }).notNull(),
    entityId: uuid('entity_id').notNull(),
    status: varchar('status', { length: 30 }).notNull().default('open'),
    reason: text('reason').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true })
});
export const storefrontReports = storefront.table('storefront_reports', {
    id: uuid('id').primaryKey().defaultRandom(),
    vendorId: uuid('vendor_id').notNull().references(() => vendors.id, { onDelete: 'cascade' }),
    reporterUserId: uuid('reporter_user_id').notNull(),
    category: varchar('category', { length: 80 }).notNull(),
    details: varchar('details', { length: 800 }),
    status: varchar('status', { length: 30 }).notNull().default('open'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});
export const vendorRelations = relations(vendors, ({ one, many }) => ({
    profile: one(vendorProfiles, { fields: [vendors.id], references: [vendorProfiles.vendorId] }),
    products: many(products),
    followers: many(vendorFollowers),
    announcements: many(announcements),
    events: many(events),
    room: one(communityRooms, { fields: [vendors.id], references: [communityRooms.vendorId] })
}));
export const productRelations = relations(products, ({ one, many }) => ({
    vendor: one(vendors, { fields: [products.vendorId], references: [vendors.id] }),
    images: many(productImages),
    reviews: many(productReviews)
}));
