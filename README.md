# LIOS Storefront Service

Production/staging-ready Node.js + PostgreSQL Web API for the **LIOS Vendor Storefront** feature.

This is a new LIOS project, but it is designed to live beside existing LIOS social, messaging, notification, and commerce services.

## What is included

- Node.js + TypeScript + Express 5 API service
- PostgreSQL schema-based architecture using the `storefront` schema
- Code-first database model using Drizzle ORM
- Migration runner and pre-generated initial migration
- Vendor storefront public APIs
- Vendor dashboard APIs
- Product listing and moderation workflow
- Product grid, product detail, wishlist, follower, cart, order, event, announcement and payout models
- Tier gating for Basic, Pro, and Brand
- 24-hour announcement frequency enforcement
- Server-side commission calculation
- Privacy-first vendor analytics: aggregate only, no buyer identity exposed
- Placeholder payment provider abstraction with mock checkout until LIOS selects the real PCI-DSS payment processor
- Messaging service hook for account manager / Brand room integration
- Windows + VS Code setup steps

## Important PRD constraints implemented

- Vendors never receive buyer real identity or profile data.
- Vendor analytics are aggregate/anonymised only.
- Commission is calculated server-side.
- Basic / Pro / Brand tier feature gates are enforced by service logic.
- Announcements are scoped to storefront followers and rate limited to one per 24 hours per storefront.
- Payment provider remains an integration abstraction because the PRD says processor selection is not confirmed.
- Employee chat content is not implemented inside this service. This service stores Brand room metadata and delegates chat to the existing LIOS Messaging Service.

## Architecture

```text
src/
  app.ts                    Express app composition
  server.ts                 HTTP server bootstrap
  config/                   Environment and runtime config
  db/                       Drizzle schema, connection, migration, seed
  middlewares/              Auth, error handling, validation, request logging
  modules/
    auth/                   Dev token endpoint and JWT middleware support
    storefronts/            Public storefront APIs
    vendor/                 Vendor dashboard APIs
    products/               Product APIs and wishlist
    cart/                   Cart APIs
    checkout/               Order and commission APIs
    announcements/          Announcement APIs
    events/                 Events and RSVP APIs
    analytics/              Aggregate-only analytics
    rooms/                  Brand room metadata / messaging handoff
  shared/                   Common helpers, errors, pagination, enums
```

## Windows local setup using VS Code

### 1. Install prerequisites

Install:

- Node.js 20 or later
- PostgreSQL 15 or later
- Visual Studio Code
- VS Code extensions:
  - ESLint
  - Prettier
  - PostgreSQL

### 2. Create local database

Open **pgAdmin** or PostgreSQL terminal and run:

```sql
CREATE DATABASE lios_storefront;
```

### 3. Open project in VS Code

```powershell
cd C:\Projects
# unzip this project here
cd lios-storefront-service
code .
```

### 4. Create environment file

Copy `.env.example` to `.env`:

```powershell
copy .env.example .env
```

Update database credentials if needed:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/lios_storefront
```

### 5. Install dependencies

```powershell
npm install
```

### 6. Run database migration

```powershell
npm run db:migrate
```

### 7. Seed demo data

```powershell
npm run db:seed
```

### 8. Start API in development mode

```powershell
npm run dev
```

Service should run at:

```text
http://localhost:4040
```

### 9. Test health endpoint

Open browser:

```text
http://localhost:4040/health
```

Or run:

```powershell
npm run test:health
```

## Demo JWT token

For local development only:

```http
POST http://localhost:4040/api/v1/dev/token
Content-Type: application/json

{
  "userId": "00000000-0000-0000-0000-000000000001",
  "role": "vendor_admin",
  "vendorId": "11111111-1111-4111-8111-111111111111"
}
```

Use returned token:

```http
Authorization: Bearer <token>
```

## Key endpoints

### Public storefront

```http
GET /api/v1/storefronts/:slug
GET /api/v1/storefronts/:slug/products
GET /api/v1/storefronts/:slug/products/:productId
GET /api/v1/storefronts/:slug/events
GET /api/v1/storefronts/:slug/about
POST /api/v1/storefronts/:slug/follow
POST /api/v1/storefronts/:slug/report
```

### Products

```http
GET /api/v1/products/:productId
POST /api/v1/products/:productId/wishlist
DELETE /api/v1/products/:productId/wishlist
POST /api/v1/products/:productId/reviews
```

### Cart / checkout

```http
GET /api/v1/cart
POST /api/v1/cart/items
DELETE /api/v1/cart/items/:itemId
POST /api/v1/checkout/quote
POST /api/v1/checkout/orders
```

### Vendor dashboard

```http
GET /api/v1/vendor/dashboard/overview
GET /api/v1/vendor/products
POST /api/v1/vendor/products
PATCH /api/v1/vendor/products/:productId
POST /api/v1/vendor/products/:productId/images
PATCH /api/v1/vendor/products/reorder
GET /api/v1/vendor/orders
PATCH /api/v1/vendor/orders/:orderId/fulfillment
GET /api/v1/vendor/analytics/summary
POST /api/v1/vendor/announcements
GET /api/v1/vendor/announcements
POST /api/v1/vendor/events
GET /api/v1/vendor/payouts
PATCH /api/v1/vendor/payout-destination
```

### Brand room metadata

```http
GET /api/v1/storefronts/:slug/room
GET /api/v1/vendor/room
PATCH /api/v1/vendor/room
```

## Production/staging notes

- Replace `JWT_SECRET` with a strong secret from Key Vault / Secrets Manager.
- Keep `ENABLE_MOCK_CHECKOUT=false` once real payment integration is selected.
- Do not expose `/api/v1/dev/token` outside local development.
- Store images in S3 or your LIOS media service. This API stores media metadata only.
- Use Redis for storefront page and announcement delivery state caching in the next scaling phase.
- Run migrations from CI/CD before deploying a new API version.

## Build

```powershell
npm run build
npm start
```
