import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { eventRsvps, events } from '../../db/schema.js';
import { badRequest, notFound } from '../../shared/errors.js';
export async function createVendorEvent(vendorId, input) {
    if (input.isPaid && (!input.priceCents || input.priceCents <= 0))
        throw badRequest('Paid events require priceCents.');
    const [row] = await db.insert(events).values({
        vendorId,
        title: input.title,
        description: input.description,
        eventType: input.eventType,
        startsAt: new Date(input.startsAt),
        endsAt: input.endsAt ? new Date(input.endsAt) : undefined,
        timezone: input.timezone ?? 'Asia/Dubai',
        isPaid: input.isPaid ?? false,
        priceCents: input.priceCents ?? 0,
        capacityLimit: input.capacityLimit,
        externalLinkEncrypted: input.externalLinkEncrypted,
        status: 'published'
    }).returning();
    return row;
}
export async function rsvpEvent(eventId, userId) {
    const event = await db.query.events.findFirst({ where: eq(events.id, eventId) });
    if (!event || event.status !== 'published')
        throw notFound('Event not found.');
    if (event.isPaid)
        throw badRequest('Paid event RSVP must start checkout before confirmation.');
    await db.insert(eventRsvps).values({ eventId, userId, status: 'confirmed' }).onConflictDoUpdate({ target: [eventRsvps.eventId, eventRsvps.userId], set: { status: 'confirmed' } });
    await db.update(events).set({ attendeeCount: sql `${events.attendeeCount} + 1` }).where(eq(events.id, eventId));
    return { eventId, status: 'confirmed' };
}
export async function cancelRsvp(eventId, userId) {
    await db.update(eventRsvps).set({ status: 'cancelled' }).where(and(eq(eventRsvps.eventId, eventId), eq(eventRsvps.userId, userId)));
    return { eventId, status: 'cancelled' };
}
