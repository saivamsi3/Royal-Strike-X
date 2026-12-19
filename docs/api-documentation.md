# ROYAL STRIKE-X — API Documentation

Base URL (development): `http://localhost:5000/api` — the Angular dev server
proxies `/api` and `/uploads` to the backend (see `proxy.conf.json`).

All request/response bodies are JSON. Success envelope:

```json
{ "success": true, "data": { ... }, "message": "optional message" }
```

Error envelope (handled centrally):

```json
{ "success": false, "message": "human-readable reason" }
```

Typical status codes: `400` validation · `401` missing/invalid token · `403`
role denied · `404` not found · `409` conflict (duplicate review, already paid,
unpaid shipped, duplicate coupon code, slot taken) · `429` rate limited.

**Auth header:** `Authorization: Bearer <jwt>`. Roles: `customer`, `admin`.
"Public" endpoints work without a token; "customer" requires any logged-in user.

**Pagination:** list endpoints accept `?page=&limit=` and return
`{ items, total, page, limit, totalPages }` inside `data`.

## Health

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/health` | Public | `{ api: "ok", database: "ok" }` |

## Auth

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `{name, email, password, phone?}` → `{token, user}`; rate limited |
| POST | `/api/auth/login` | Public | `{email, password}` → `{token, user}`; rate limited; deactivated accounts rejected |
| GET | `/api/auth/me` | Customer | Current user profile |
| PUT | `/api/auth/me` | Customer | Update `{name, phone}` |
| PUT | `/api/auth/me/password` | Customer | `{currentPassword, newPassword}`; current password verified server-side |
| GET | `/api/auth/admin-check` | Admin | Role sanity check |

## Turfs (public)

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/turfs` | Public | `?search=&city=&sort=&page=&limit=` → `{items, pagination}`; only active turfs |
| GET | `/api/turfs/locations` | Public | Distinct cities for the home page |
| GET | `/api/turfs/:id` | Public | Detail incl. images, facilities, `latitude`, `longitude`, average rating |
| GET | `/api/turfs/:id/slots` | Public | `?date=YYYY-MM-DD` availability grid: available, booked, already started, unavailable |

## Bookings

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/bookings` | Customer | `{slotId, notes?}`; race-safe; reference `RSX-YYMMDD-XXXX`; price from slot; **pay-at-turf** (no online payment) |
| GET | `/api/bookings` | Customer | My bookings (upcoming + history) |
| GET | `/api/bookings/:id` | Customer | Owner or admin |
| POST | `/api/bookings/:id/cancel` | Customer | Owner cancel; frees the slot |

## Store (public)

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/products/categories` | Public | Category tiles |
| GET | `/api/products` | Public | `?search=&category=&brand=&minPrice=&maxPrice=&inStock=&sort=&page=&limit=`; items carry `averageRating`/`reviewCount` |
| GET | `/api/products/:slug` | Public | Detail incl. gallery + rating stats |

## Cart (customer)

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/cart` | Customer | `data.cart = {items, subtotal, itemCount}`; flagged lines for stock problems |
| POST | `/api/cart` | Customer | `{productId, quantity}`; stock validated server-side |
| PATCH | `/api/cart/:itemId` | Customer | `{quantity}` |
| DELETE | `/api/cart/:itemId` | Customer | Remove one line |
| DELETE | `/api/cart` | Customer | Clear cart |

## Coupons (customer)

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/coupons/validate` | Customer | `{code, subtotal}` → discount preview; checks validity window, min order, usage limit, active flag |

## Orders (customer)

Order statuses: `pending` (awaiting payment, created at checkout) → `confirmed`
(payment verified) → `shipped` → `delivered`; `cancelled` any time before
`delivered` (restocks items). Only **paid** orders can be shipped (409
otherwise). Cancel is allowed for `pending` and `confirmed` (restocks; cancels
the payment session for pending).

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/orders/checkout` | Customer | `{recipientName, phone, addressLine1, addressLine2?, city, state, postalCode, couponCode?}`; one transaction: total recomputed server-side, coupon consumed, stock row-locked + decremented, cart cleared, price snapshots frozen. Creates `pending` order `RSXO-YYMMDD-XXXX` with `discountAmount`. 201 |
| GET | `/api/orders` | Customer | My orders, newest first |
| GET | `/api/orders/:id` | Customer | Owner or admin; includes payment status |
| GET | `/api/orders/:id/invoice` | Customer | Owner PDF invoice (`application/pdf`); paid orders only |
| POST | `/api/orders/:id/cancel` | Customer | Owner cancel (`pending`/`confirmed`); restocks |

## Payments (customer, store orders only)

Razorpay-style integration with env-driven placeholder keys in development.
`create-order` produces a `local_*` dev session (only while keys are
placeholders) so the Pay-now button is testable without the gateway popup;
verify then auto-confirms without HMAC (real keys → HMAC
`provider_order_id|payment_id` verified server-side).

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/payments/create-order` | Customer | `{orderId}` → session `{providerOrderId, amount, currency, keyId?}`; idempotent per order |
| POST | `/api/payments/verify` | Customer | `{orderId, providerOrderId, providerPaymentId, signature}`; wrong signature → 400 + payment `failed`; valid → order `confirmed` + payment `captured` + confirmation email; already-verified → 409 "This order is already paid." |
| GET | `/api/payments/order/:orderId` | Customer | Payment status for an order |

## Reviews (customer)

Writing a review requires a **verified purchase** (delivered/shipped order item)
or **confirmed booking** of the turf; one review per user per turf/product
(duplicate → 409; non-purchaser → 403).

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/reviews` | Public | `?turfId=&productId=&page=&limit=`; `data.stats = {averageRating, reviewCount}`; list only when `turfId`/`productId` given |
| POST | `/api/reviews` | Customer | `{turfId | productId, rating, comment?}`; 409 duplicate, 403 not purchased |
| GET | `/api/reviews/mine` | Customer | `?turfId=&productId=` — my review for a target |
| PUT | `/api/reviews/:id` | Customer | Owner edit `{rating, comment?}` (added 2026-11-17) |
| DELETE | `/api/reviews/:id` | Admin | Admin moderation |

## Admin (role: admin)

### Turfs & slots

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/turfs` | List incl. inactive; supports `?search=&city=` |
| POST | `/api/admin/turfs` | Create (name, description, location, city, price, facilities, lat/lng optional) |
| GET | `/api/admin/turfs/:id` | Detail incl. inactive |
| PUT | `/api/admin/turfs/:id` | Update (lat/lng validated as a pair) |
| DELETE | `/api/admin/turfs/:id` | Soft delete (deactivate) |
| POST | `/api/admin/turfs/:id/images` | Multipart field `image`; JPEG/PNG/WebP ≤ 5 MB |
| DELETE | `/api/admin/turfs/:id/images/:imageId` | Delete image |
| GET | `/api/admin/turfs/:id/slots` | `?from=&to=` |
| POST | `/api/admin/turfs/:id/slots/generate` | `{date}` or `{from, to}` (≤ 14 days); uses operating hours; skips existing |
| PATCH | `/api/admin/turfs/:id/slots/:slotId` | `{price?, isAvailable?}`; booked slots protected |
| DELETE | `/api/admin/turfs/:id/slots/:slotId` | Blocked when booked |

### Bookings, orders, users, dashboard

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/bookings` | `?status=&turfId=` |
| GET | `/api/admin/orders` | `?status=` |
| PATCH | `/api/admin/orders/:id/status` | `{status}`; transitions: `confirmed`→`shipped`→`delivered`, `cancelled` (restocks); unpaid `pending` cannot ship (409); terminal states locked |
| GET | `/api/admin/users` | `?search=&role=` with per-user stats |
| GET | `/api/admin/users/:id` | Detail |
| PATCH | `/api/admin/users/:id/status` | `{isActive}`; deactivate/activate customers (admins protected) |
| GET | `/api/admin/dashboard` | Aggregated metrics + 7-day revenue trend + top turfs + low stock |

### Products

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/products` | List incl. inactive; `?search=&category=` |
| POST | `/api/admin/products` | Create; server-generated slug |
| GET | `/api/admin/products/:id` | Detail |
| PUT | `/api/admin/products/:id` | Update |
| DELETE | `/api/admin/products/:id` | Soft delete |
| POST | `/api/admin/products/:id/images` | Multipart field `image` |
| DELETE | `/api/admin/products/:id/images/:imageId` | Delete image |

### Coupons

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/coupons` | All coupons with `usedCount` |
| POST | `/api/admin/coupons` | `{code, discountType: 'percent' | 'fixed', discountValue, description?, minOrderAmount?, maxDiscountAmount?, validFrom?, validUntil?, usageLimit?}`; duplicate code → 409 |
| GET | `/api/admin/coupons/:id` | Detail |
| PUT | `/api/admin/coupons/:id` | Update |
| DELETE | `/api/admin/coupons/:id` | Delete (past orders keep their discount snapshot) |

### Reports

| Method | Path | Notes |
|---|---|---|
| GET | `/api/admin/reports` | Revenue (non-cancelled), paid-order count, average order value, discounts given, monthly revenue (last 6 months), top products by revenue, coupon performance |

## Uploads

`/uploads/...` serves admin-uploaded turf/product images (static, proxied in dev).
Seeded placeholder paths (`/images/...`) intentionally 404 in development until
real uploads replace them.

## Database migrations

| File | Contents |
|---|---|
| `001_initial_schema.sql` | Core tables (users, turfs, turf_images, turf_slots, bookings, categories, products, product_images, orders, order_items, payments) |
| `002_turf_slot_settings.sql` | Per-turf operating hours |
| `003_users_is_active.sql` | Account soft-deactivation |
| `004_phase11_payments_coupons.sql` | Coupons; payments shaped for orders+bookings; `orders.discount_amount`, `orders.coupon_code` snapshot; `turfs.latitude/longitude` |

Apply with `npm run migrate` (tracked in `schema_migrations`); dev demo data via
`npm run seed`.
