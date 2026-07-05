import { and, desc, eq, gte } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { announcements, vendors } from '../../db/schema.js';
import { badRequest, forbidden } from '../../shared/errors.js';
import { moderateText } from '../../shared/moderation.js';

function reachForTier(tier: string, scheduledAt?: Date) {
  if (tier === 'basic') return { scope: 'followers_only', exploreExpiresAt: null as Date | null };
  if (tier === 'pro') {
    if (scheduledAt) throw forbidden('Scheduling announcements is available for Brand tier in this build.');
    return { scope: 'followers_explore_2h', exploreExpiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) };
  }
  return { scope: 'followers_explore_6h', exploreExpiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000) };
}

export async function createAnnouncement(vendorId: string, input: { title: string; body: string; scheduledAt?: string; imageMediaId?: string }) {
  const vendor = await db.query.vendors.findFirst({ where: eq(vendors.id, vendorId) });
  if (!vendor) throw badRequest('Vendor not found.');
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = await db.query.announcements.findFirst({ where: and(eq(announcements.vendorId, vendorId), gte(announcements.createdAt, since)), orderBy: [desc(announcements.createdAt)] });
  if (recent) throw forbidden('Only one announcement per 24 hours is allowed per storefront.');
  const moderation = moderateText(`${input.title} ${input.body}`);
  if (!moderation.approved) throw badRequest('Announcement cannot be published as written.', moderation);
  const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt) : undefined;
  if (scheduledAt && vendor.tier === 'basic') throw forbidden('Scheduling requires Pro or Brand tier.');
  const reach = reachForTier(vendor.tier, scheduledAt);
  const [row] = await db.insert(announcements).values({ vendorId, title: input.title, body: input.body, imageMediaId: input.imageMediaId, status: scheduledAt ? 'scheduled' : 'published', scheduledAt, publishedAt: scheduledAt ? undefined : new Date(), reachScope: reach.scope, exploreExpiresAt: reach.exploreExpiresAt }).returning();
  return row;
}

export async function listAnnouncements(vendorId: string) {
  return db.query.announcements.findMany({ where: eq(announcements.vendorId, vendorId), orderBy: [desc(announcements.createdAt)], limit: 100 });
}
