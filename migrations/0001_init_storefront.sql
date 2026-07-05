CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE SCHEMA IF NOT EXISTS storefront;

CREATE TABLE IF NOT EXISTS storefront.vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL,
  legal_name varchar(180) NOT NULL,
  display_name varchar(120) NOT NULL,
  slug varchar(140) NOT NULL UNIQUE,
  tier varchar(20) NOT NULL DEFAULT 'basic',
  status varchar(30) NOT NULL DEFAULT 'pending_review',
  is_verified boolean NOT NULL DEFAULT false,
  is_corporate boolean NOT NULL DEFAULT false,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ck_storefront_vendor_tier CHECK (tier IN ('basic','pro','brand')),
  CONSTRAINT ck_storefront_vendor_status CHECK (status IN ('draft','pending_review','active','suspended','rejected'))
);
CREATE INDEX IF NOT EXISTS ix_storefront_vendors_owner ON storefront.vendors(owner_user_id);
CREATE INDEX IF NOT EXISTS ix_storefront_vendors_status ON storefront.vendors(status);

CREATE TABLE IF NOT EXISTS storefront.vendor_profiles (
  vendor_id uuid PRIMARY KEY REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  bio varchar(160) NOT NULL DEFAULT '',
  about varchar(500) NOT NULL DEFAULT '',
  avatar_media_id uuid,
  cover_media_id uuid,
  default_gradient varchar(80) NOT NULL DEFAULT 'lios_blue',
  city varchar(80),
  country varchar(80),
  response_time varchar(40) NOT NULL DEFAULT 'within_24_hours',
  refund_policy varchar(300) NOT NULL DEFAULT 'Refunds are handled according to LIOS policy.',
  account_manager_name varchar(120),
  account_manager_user_id uuid,
  member_since timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS storefront.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_vendor_id uuid REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  url text NOT NULL,
  mime_type varchar(80) NOT NULL,
  size_bytes integer NOT NULL,
  width integer,
  height integer,
  moderation_status varchar(30) NOT NULL DEFAULT 'pending_review',
  moderation_reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS storefront.service_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(20) NOT NULL UNIQUE,
  name varchar(50) NOT NULL,
  monthly_price_aed_cents integer NOT NULL,
  product_limit integer,
  features jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS storefront.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  title varchar(140) NOT NULL,
  slug varchar(160) NOT NULL,
  description text NOT NULL,
  category varchar(40) NOT NULL,
  product_type varchar(50) NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'draft',
  price_cents integer NOT NULL CHECK(price_cents >= 0),
  currency varchar(3) NOT NULL DEFAULT 'AED',
  original_price_cents integer,
  action_label varchar(40) NOT NULL DEFAULT 'Add to Cart',
  badge_text varchar(10),
  delivery_info varchar(180) NOT NULL DEFAULT 'Delivered by vendor.',
  sort_order integer NOT NULL DEFAULT 0,
  is_featured_deal boolean NOT NULL DEFAULT false,
  inventory_quantity integer,
  rating_avg numeric(3,2) NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  moderation_reason text,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_storefront_products_vendor_slug UNIQUE(vendor_id, slug),
  CONSTRAINT ck_storefront_product_category CHECK(category IN ('physical_goods','digital_products','courses','live_sessions','community_room_passes','calendar_events')),
  CONSTRAINT ck_storefront_product_status CHECK(status IN ('draft','pending_moderation','active','rejected','archived'))
);
CREATE INDEX IF NOT EXISTS ix_storefront_products_vendor_status ON storefront.products(vendor_id, status);
CREATE INDEX IF NOT EXISTS ix_storefront_products_type ON storefront.products(vendor_id, product_type);
CREATE INDEX IF NOT EXISTS ix_storefront_products_sort ON storefront.products(vendor_id, sort_order);

CREATE TABLE IF NOT EXISTS storefront.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES storefront.products(id) ON DELETE CASCADE,
  media_asset_id uuid NOT NULL REFERENCES storefront.media_assets(id) ON DELETE RESTRICT,
  alt_text varchar(180) NOT NULL DEFAULT 'Product image',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_storefront_product_images_product ON storefront.product_images(product_id, sort_order);

CREATE TABLE IF NOT EXISTS storefront.plan_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  title varchar(120) NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS storefront.plan_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid NOT NULL REFERENCES storefront.plan_groups(id) ON DELETE CASCADE,
  name varchar(100) NOT NULL,
  price_label varchar(80) NOT NULL,
  is_most_popular boolean NOT NULL DEFAULT false,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  action_label varchar(40) NOT NULL DEFAULT 'Select',
  sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS storefront.vendor_followers (
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  notifications_enabled boolean NOT NULL DEFAULT true,
  CONSTRAINT pk_storefront_vendor_followers PRIMARY KEY(vendor_id, user_id)
);
CREATE INDEX IF NOT EXISTS ix_storefront_vendor_followers_user ON storefront.vendor_followers(user_id);

CREATE TABLE IF NOT EXISTS storefront.product_wishlists (
  product_id uuid NOT NULL REFERENCES storefront.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_storefront_product_wishlists PRIMARY KEY(product_id, user_id)
);
CREATE INDEX IF NOT EXISTS ix_storefront_product_wishlists_user ON storefront.product_wishlists(user_id);

CREATE TABLE IF NOT EXISTS storefront.carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_storefront_carts_active_user UNIQUE(user_id, status)
);

CREATE TABLE IF NOT EXISTS storefront.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES storefront.carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES storefront.products(id) ON DELETE RESTRICT,
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE RESTRICT,
  quantity integer NOT NULL DEFAULT 1 CHECK(quantity > 0),
  unit_price_cents integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ux_storefront_cart_items_cart_product UNIQUE(cart_id, product_id)
);

CREATE TABLE IF NOT EXISTS storefront.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number varchar(40) NOT NULL UNIQUE,
  buyer_user_id uuid NOT NULL,
  buyer_reference varchar(40) NOT NULL,
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE RESTRICT,
  status varchar(30) NOT NULL DEFAULT 'pending_payment',
  payment_status varchar(30) NOT NULL DEFAULT 'pending',
  currency varchar(3) NOT NULL DEFAULT 'AED',
  gross_amount_cents integer NOT NULL,
  commission_cents integer NOT NULL,
  vendor_net_cents integer NOT NULL,
  payment_provider varchar(40) NOT NULL DEFAULT 'mock',
  payment_reference varchar(120),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE INDEX IF NOT EXISTS ix_storefront_orders_vendor_status ON storefront.orders(vendor_id, status);
CREATE INDEX IF NOT EXISTS ix_storefront_orders_buyer ON storefront.orders(buyer_user_id);

CREATE TABLE IF NOT EXISTS storefront.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES storefront.orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES storefront.products(id) ON DELETE RESTRICT,
  product_title_snapshot varchar(160) NOT NULL,
  product_category_snapshot varchar(40) NOT NULL,
  quantity integer NOT NULL,
  unit_price_cents integer NOT NULL,
  gross_amount_cents integer NOT NULL,
  commission_rate numeric(5,3) NOT NULL,
  commission_cents integer NOT NULL,
  vendor_net_cents integer NOT NULL,
  fulfillment_status varchar(30) NOT NULL DEFAULT 'pending',
  tracking_reference varchar(120)
);
CREATE INDEX IF NOT EXISTS ix_storefront_order_items_order ON storefront.order_items(order_id);

CREATE TABLE IF NOT EXISTS storefront.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES storefront.products(id) ON DELETE CASCADE,
  order_item_id uuid REFERENCES storefront.order_items(id) ON DELETE SET NULL,
  reviewer_user_id uuid NOT NULL,
  reviewer_username_snapshot varchar(80) NOT NULL,
  rating integer NOT NULL CHECK(rating BETWEEN 1 AND 5),
  text varchar(500) NOT NULL,
  vendor_response varchar(500),
  is_verified_purchase boolean NOT NULL DEFAULT true,
  status varchar(30) NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_storefront_reviews_product ON storefront.product_reviews(product_id);

CREATE TABLE IF NOT EXISTS storefront.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  title varchar(80) NOT NULL,
  body varchar(500) NOT NULL,
  image_media_id uuid REFERENCES storefront.media_assets(id) ON DELETE SET NULL,
  status varchar(30) NOT NULL DEFAULT 'published',
  reach_scope varchar(40) NOT NULL DEFAULT 'followers_only',
  scheduled_at timestamptz,
  published_at timestamptz,
  explore_expires_at timestamptz,
  open_rate numeric(5,2) NOT NULL DEFAULT 0,
  reach_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_storefront_announcements_vendor_published ON storefront.announcements(vendor_id, published_at);

CREATE TABLE IF NOT EXISTS storefront.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  title varchar(140) NOT NULL,
  description text,
  event_type varchar(50) NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  timezone varchar(60) NOT NULL DEFAULT 'Asia/Dubai',
  is_paid boolean NOT NULL DEFAULT false,
  price_cents integer NOT NULL DEFAULT 0,
  capacity_limit integer,
  attendee_count integer NOT NULL DEFAULT 0,
  external_link_encrypted text,
  status varchar(30) NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_storefront_events_vendor_start ON storefront.events(vendor_id, starts_at);

CREATE TABLE IF NOT EXISTS storefront.event_rsvps (
  event_id uuid NOT NULL REFERENCES storefront.events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'confirmed',
  order_id uuid REFERENCES storefront.orders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_storefront_event_rsvps PRIMARY KEY(event_id, user_id)
);

CREATE TABLE IF NOT EXISTS storefront.community_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL UNIQUE REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  messaging_room_id uuid,
  name varchar(120) NOT NULL,
  description varchar(200) NOT NULL,
  access_type varchar(30) NOT NULL DEFAULT 'invite_only',
  is_active boolean NOT NULL DEFAULT false,
  member_count integer NOT NULL DEFAULT 0,
  approved_domains jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS storefront.room_members (
  room_id uuid NOT NULL REFERENCES storefront.community_rooms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role varchar(30) NOT NULL DEFAULT 'member',
  status varchar(30) NOT NULL DEFAULT 'active',
  invited_by_user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pk_storefront_room_members PRIMARY KEY(room_id, user_id)
);

CREATE TABLE IF NOT EXISTS storefront.payout_destinations (
  vendor_id uuid PRIMARY KEY REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  destination_type varchar(40) NOT NULL DEFAULT 'bank_account',
  masked_account varchar(80) NOT NULL,
  encrypted_payload text NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'pending_verification',
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS storefront.payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE RESTRICT,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  gross_cents integer NOT NULL,
  commission_cents integer NOT NULL,
  net_cents integer NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'scheduled',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ix_storefront_payouts_vendor_period ON storefront.payouts(vendor_id, period_start);

CREATE TABLE IF NOT EXISTS storefront.analytics_daily (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  date timestamptz NOT NULL,
  page_views integer NOT NULL DEFAULT 0,
  unique_visitors integer NOT NULL DEFAULT 0,
  add_to_cart_count integer NOT NULL DEFAULT 0,
  checkout_completion_count integer NOT NULL DEFAULT 0,
  gross_revenue_cents integer NOT NULL DEFAULT 0,
  commission_cents integer NOT NULL DEFAULT 0,
  net_revenue_cents integer NOT NULL DEFAULT 0,
  audience_aggregate jsonb NOT NULL DEFAULT '{}'::jsonb,
  CONSTRAINT ux_storefront_analytics_daily_vendor_date UNIQUE(vendor_id, date)
);

CREATE TABLE IF NOT EXISTS storefront.moderation_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid REFERENCES storefront.vendors(id) ON DELETE SET NULL,
  entity_type varchar(40) NOT NULL,
  entity_id uuid NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'open',
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE TABLE IF NOT EXISTS storefront.storefront_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES storefront.vendors(id) ON DELETE CASCADE,
  reporter_user_id uuid NOT NULL,
  category varchar(80) NOT NULL,
  details varchar(800),
  status varchar(30) NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);
