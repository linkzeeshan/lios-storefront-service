import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db, closeDb } from './client.js';
import { analyticsDaily, communityRooms, mediaAssets, productImages, products, serviceTiers, vendorProfiles, vendors } from './schema.js';
const vendorId = '11111111-1111-4111-8111-111111111111';
const ownerUserId = '00000000-0000-0000-0000-000000000001';
async function main() {
    await db.insert(serviceTiers).values([
        { code: 'basic', name: 'Basic', monthlyPriceAedCents: 9900, productLimit: 20, features: { announcements: 'followers_only', dashboard: 'basic' } },
        { code: 'pro', name: 'Pro', monthlyPriceAedCents: 24900, productLimit: null, features: { announcements: 'followers_explore_2h', analytics: 'advanced' } },
        { code: 'brand', name: 'Brand', monthlyPriceAedCents: 59900, productLimit: null, features: { announcements: 'followers_explore_6h', room: true, accountManager: true } }
    ]).onConflictDoNothing();
    await db.insert(vendors).values({
        id: vendorId,
        ownerUserId,
        legalName: 'Mindful Wellness FZ LLC',
        displayName: 'Mindful Wellness Store',
        slug: 'mindful-wellness',
        tier: 'brand',
        status: 'active',
        isVerified: true,
        isCorporate: true,
        approvedAt: new Date()
    }).onConflictDoNothing();
    await db.insert(vendorProfiles).values({
        vendorId,
        bio: 'Wellness tools, courses and events for mindful teams.',
        about: 'Mindful Wellness provides privacy-first wellness products, digital courses and corporate employee wellbeing experiences inside LIOS.',
        city: 'Dubai',
        country: 'UAE',
        responseTime: 'within_4_hours',
        refundPolicy: 'Digital products are final after access. Physical products follow vendor fulfilment policy.',
        accountManagerName: 'LIOS Account Manager',
        memberSince: new Date()
    }).onConflictDoUpdate({ target: vendorProfiles.vendorId, set: { bio: 'Wellness tools, courses and events for mindful teams.', updatedAt: new Date() } });
    await db.insert(mediaAssets).values([
        { id: '22222222-2222-4222-8222-222222222222', ownerVendorId: vendorId, url: 'https://cdn.lios.local/storefront/demo-journal.png', mimeType: 'image/png', sizeBytes: 250000, width: 1200, height: 900, moderationStatus: 'approved' },
        { id: '33333333-3333-4333-8333-333333333333', ownerVendorId: vendorId, url: 'https://cdn.lios.local/storefront/demo-course.png', mimeType: 'image/png', sizeBytes: 260000, width: 1200, height: 900, moderationStatus: 'approved' }
    ]).onConflictDoNothing();
    const existing = await db.query.products.findFirst({ where: eq(products.vendorId, vendorId) });
    if (!existing) {
        const [journal] = await db.insert(products).values({
            vendorId,
            title: 'Guided Reflection Journal',
            slug: 'guided-reflection-journal',
            description: 'A physical guided journal for daily reflection, gratitude prompts and mindful planning.',
            category: 'physical_goods',
            productType: 'Journal',
            status: 'active',
            priceCents: 8900,
            originalPriceCents: 10900,
            badgeText: 'NEW',
            deliveryInfo: 'Ships within 3-5 business days',
            sortOrder: 1,
            isFeaturedDeal: true,
            publishedAt: new Date()
        }).returning();
        await db.insert(productImages).values({ productId: journal.id, mediaAssetId: '22222222-2222-4222-8222-222222222222', altText: 'Guided Reflection Journal' });
        const [course] = await db.insert(products).values({
            vendorId,
            title: 'Workplace Calm Mini Course',
            slug: 'workplace-calm-mini-course',
            description: 'A short digital course designed to help employees manage stress during high-pressure workdays.',
            category: 'courses',
            productType: 'Course',
            status: 'active',
            priceCents: 14900,
            actionLabel: 'Start Course',
            deliveryInfo: 'Instant digital access',
            sortOrder: 2,
            publishedAt: new Date()
        }).returning();
        await db.insert(productImages).values({ productId: course.id, mediaAssetId: '33333333-3333-4333-8333-333333333333', altText: 'Workplace Calm Mini Course' });
    }
    await db.insert(communityRooms).values({
        vendorId,
        name: 'Mindful Wellness Employee Room',
        description: 'Invite-only employee wellbeing community for signed corporate members.',
        accessType: 'invite_only',
        isActive: true,
        memberCount: 24,
        approvedDomains: ['mindfulwellness.example']
    }).onConflictDoNothing();
    await db.insert(analyticsDaily).values({
        vendorId,
        date: new Date(),
        pageViews: 120,
        uniqueVisitors: 87,
        addToCartCount: 18,
        checkoutCompletionCount: 5,
        grossRevenueCents: 56800,
        commissionCents: 6240,
        netRevenueCents: 50560,
        audienceAggregate: { countries: { UAE: 70, UK: 20, US: 10 }, ageRanges: { '25-34': 45, '35-44': 35, '45+': 20 } }
    }).onConflictDoNothing();
    console.log('Seed complete. Demo vendorId:', vendorId);
}
main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
}).finally(async () => closeDb());
