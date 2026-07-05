import { and, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { productReviews, productWishlists, products } from '../../db/schema.js';
import { badRequest, notFound } from '../../shared/errors.js';
import { moderateText } from '../../shared/moderation.js';

export async function getProduct(productId: string) {
  const product = await db.query.products.findFirst({ where: eq(products.id, productId), with: { images: true } });
  if (!product || product.status !== 'active') throw notFound('Product not found.');
  return product;
}

export async function setWishlist(productId: string, userId: string, saved: boolean) {
  const product = await db.query.products.findFirst({ where: eq(products.id, productId) });
  if (!product || product.status !== 'active') throw notFound('Product not found.');
  if (saved) {
    await db.insert(productWishlists).values({ productId, userId }).onConflictDoNothing();
  } else {
    await db.delete(productWishlists).where(and(eq(productWishlists.productId, productId), eq(productWishlists.userId, userId)));
  }
  return { productId, saved };
}

export async function createReview(productId: string, userId: string, body: { rating: number; text: string; reviewerUsername: string }) {
  const moderation = moderateText(body.text);
  if (!moderation.approved) throw badRequest('Review cannot be published as written.', moderation);
  const [row] = await db.insert(productReviews).values({
    productId,
    reviewerUserId: userId,
    reviewerUsernameSnapshot: body.reviewerUsername,
    rating: body.rating,
    text: body.text,
    isVerifiedPurchase: false,
    status: 'published'
  }).returning();
  return row;
}
