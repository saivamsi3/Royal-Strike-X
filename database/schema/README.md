# ROYAL STRIKE-X — Database Schema (Phase 3)

Authoritative SQL lives in [`../migrations/`](../migrations/) and is applied by
the migration runner (`npm run migrate` inside `backend/`). This document
summarizes the design; the migration files are the source of truth.

## Entity overview

```text
users ─┬─< bookings >─ turf_slots >─ turfs ─┬─< turf_images
       │                                    └─< reviews (turf side)
       ├─< orders ─< order_items >─ products ─┬─< product_images
       ├─< cart_items >───────────────────────┘
       └─< reviews (product side)
categories ──< products
```

## Tables

| Table | Purpose | Key rules |
|---|---|---|
| `users` | Accounts for customers and admins | `role` CHECK (`customer`/`admin`); case-insensitive unique email via index on `lower(email)`; bcrypt `password_hash` only |
| `categories` | Product categories | unique `name` and `slug` |
| `turfs` | Bookable cricket turfs | `price_per_hour > 0`; `facilities TEXT[]`; indexed on `city`, `is_active`; `created_by` → `users` |
| `turf_images` | Turf gallery | `turf_id` FK `ON DELETE CASCADE`; `is_primary`, `sort_order` |
| `turf_slots` | Bookable time slots | `end_time > start_time`; `price >= 0`; **UNIQUE (turf_id, slot_date, start_time)** prevents duplicate slots; indexed `(turf_id, slot_date)` |
| `bookings` | Slot reservations | status CHECK (`confirmed`/`cancelled`/`completed`); unique `booking_reference`; **partial unique index on `slot_id` WHERE status = 'confirmed'** — database-level double-booking prevention; cancelled slots become re-bookable |
| `products` | Store items | `price > 0`, `stock_quantity >= 0`; unique `slug`; FK to `categories` |
| `product_images` | Product gallery | `product_id` FK `ON DELETE CASCADE` |
| `cart_items` | One cart row per user/product | `quantity > 0`; **UNIQUE (user_id, product_id)**; both FKs `ON DELETE CASCADE` |
| `orders` | Purchase records with shipping snapshot | status CHECK (`pending`/`confirmed`/`shipped`/`delivered`/`cancelled`); unique `order_reference` |
| `order_items` | Line items with purchase-time snapshots | `product_name`/`unit_price` snapshots; product FK blocks deleting ordered products (NO ACTION) |
| `reviews` | Ratings for exactly one turf OR one product | `rating BETWEEN 1 AND 5`; CHECK ensures exactly one target; one review per user per target (partial unique indexes) |

## Conventions

- `BIGINT GENERATED ALWAYS AS IDENTITY` primary keys.
- `TIMESTAMPTZ NOT NULL DEFAULT now()` timestamps.
- Money as `NUMERIC(10, 2)` with CHECK constraints. The backend **always
  recalculates prices** — client-provided amounts are never trusted.
- `updated_at` is maintained by the service layer on updates.
- All queries must use parameterized SQL (`pg` placeholders) — never string
  interpolation.
- Booking, cancellation, checkout and inventory mutations must run in
  transactions.

## Applied via

```powershell
cd backend
npm run migrate   # applies database/migrations/*.sql (tracked in schema_migrations)
npm run seed      # applies database/seeds/*.sql (tracked in schema_seeds, idempotent)
```
