# ROYAL STRIKE-X — Todo Checklist

Live task checklist for all 12 phases. A task is marked complete only after its
implementation **and** tests/builds pass.

Legend: `[x]` done · `[ ]` pending

> Note (2026-11-17): the original `docs/` folder was lost from the machine
> (never committed to git). This file was rebuilt from `plan.md`, `README.md`
> and the actual code. Phases 1–10 reflect the verified state of the previous
> sessions; Phase 11 reflects this session.

## Phase 1 — Project Setup and Environment
- [x] Initialize git repo and workspace folders (`src/`, `backend/`, `database/`).
- [x] Node.js, npm, PostgreSQL 18 verified; exact versions reported.
- [x] Angular workspace at repo root (Tailwind CSS v4, Vitest).
- [x] Express + TypeScript backend skeleton (`backend/`) with health endpoint.
- [x] `backend/.env.example` with placeholders; env validation at startup.
- [x] `npm run dev` (backend, port 5000) and `npm start` (frontend, port 4200) verified; `/api` proxied.

## Phase 2 — Angular Frontend Architecture and UI Foundation
- [x] Core layout (navbar + sidebar + main) and shared UI components (Card, Loading, buttons, badges).
- [x] Routing skeleton, page titles, lazy-loaded feature folders.
- [x] Design tokens in `src/styles.css` (brand colors, typography, responsive rules).
- [x] Brand assets (logo, favicon) and index.html metadata.

## Phase 3 — PostgreSQL Database and Backend Foundation
- [x] Migration runner (`npm run migrate`, tracked in `schema_migrations`).
- [x] `database/migrations/001_initial_schema.sql` (users, turfs, turf_images, turf_slots, bookings, categories, products, product_images, orders, order_items, payments).
- [x] Parameterized SQL repositories, connection pool, health check.
- [x] Idempotent dev seed (`npm run seed`) with demo users/turfs/products/slots.
- [x] Centralized error handler + `ApiError` classes; JSON envelope `{success, data, message}`.

## Phase 4 — Authentication and Authorization
- [x] Register/login with bcrypt password hashing.
- [x] JWT auth (`requireAuth`) + role guard (`requireRole('admin')`).
- [x] Angular auth service, token storage, login/redirect-return flow, role-based nav.
- [x] Route guards for account and admin areas; auth interceptor.
- [x] Login rate limiting.

## Phase 5 — Home Page and Turf Management
- [x] Home page with search, popular locations, featured turfs.
- [x] Turf list with filters, sorting, pagination; turf detail with gallery/facilities.
- [x] Admin turf CRUD with validated image upload/delete (JPEG/PNG/WebP ≤ 5 MB).
- [x] Server-generated stable slugs for turfs/products.

## Phase 6 — Turf Slots and Availability Management
- [x] Per-turf operating hours configuration.
- [x] Public availability API `GET /api/turfs/:id/slots?date=...`.
- [x] Admin slot generation (single date or 14-day range), price edit, availability toggle.
- [x] Booking-guarded slot delete; concurrency-safe generation (row locks + unique index).
- [x] Slot grid UI: Available / Booked / Already started / Unavailable.

## Phase 7 — Complete Turf Booking System
- [x] Booking summary (server-computed price) and confirm flow with reference `RSX-YYMMDD-XXXX`.
- [x] Double-booking prevention at DB level (race-safe insert, verified with parallel tests).
- [x] My Bookings (upcoming/history) and cancellation frees the slot.
- [x] Admin bookings list with filters and cancel.
- [x] Guests redirected to login and returned to the turf page.

## Phase 8 — Cricket Sports Equipment Store
- [x] Store home (category tiles, newest products), product list with URL-driven filters/sort/pagination.
- [x] Product detail with gallery and stock display.
- [x] Admin product CRUD + image upload/delete; soft delete (deactivate).

## Phase 9 — Shopping Cart, Checkout and Orders
- [x] Cart service with live navbar badge; server-validated stock on every cart write.
- [x] Checkout (Reactive Forms) with delivery details.
- [x] One-transaction checkout: total recomputed server-side, stock locked and decremented, cart cleared, price snapshots frozen.
- [x] Order references `RSXO-YYMMDD-XXXX`; My Orders + order detail; customer cancel restocks.
- [x] Admin order management with status transitions (confirmed → shipped → delivered; cancelled restocks).

## Phase 10 — Customer Dashboard and Admin Dashboard
- [x] `/account` overview with stats and recent bookings/orders.
- [x] Profile edit (name/phone) + password change (current password verified server-side).
- [x] Admin dashboard with SQL-aggregated metrics, revenue trend chart, top turfs, low-stock alerts.
- [x] Admin customers: search, filters, per-user stats, deactivate/reactivate (deactivated users blocked instantly).

## Phase 11 — Advanced Features and Integrations
- [x] Razorpay-style payment integration for store orders (env-driven placeholder keys; **store orders only** — bookings stay pay-at-turf).
- [x] Checkout creates `pending` order; payment verify flips it to `confirmed` (server-side signature check).
- [x] Payment status tracking (`GET /api/payments/order/:orderId`).
- [x] Email notifications in dev console-log mode (nodemailer jsonTransport when no SMTP host).
- [x] Reviews with verified-purchase gate (must have bought the product / booked the turf); duplicate review → 409.
- [x] Review stats (average + count) on turf and product detail pages; owner review edit `PUT /api/reviews/:id`.
- [x] Discount coupons: admin CRUD, checkout validation, per-coupon usage limits, single-use consumption inside the checkout transaction.
- [x] Coupon discount preview in checkout; discount snapshot on the order.
- [x] PDF invoice download for paid orders (`GET /api/orders/:id/invoice`, authenticated blob download).
- [x] Maps: turf detail shows OpenStreetMap iframe from stored lat/lng.
- [x] Admin coupons page (`/admin/coupons`) with create/edit/activate/deactivate/delete.
- [x] Admin sales reports (`/admin/reports`): revenue, paid orders, average order value, discounts given, 6-month revenue bars, top products, coupon performance.
- [x] Migration `004_phase11_payments_coupons.sql` (payments, coupons, orders.discount_amount, turf lat/lng).
- [x] Local dev payment sessions (`local_*`) so Pay-now is testable without real Razorpay keys (only creatable while keys are placeholders).
- [x] Shipped-guard: `pending` orders cannot be marked shipped (409 with clear message).
- [x] Browser E2E verified: rating/map/reviews, review create + edit, coupon checkout (SAVE10 → ₹70 off), Pay-now → confirmed, invoice download, admin coupon CRUD, admin reports.

## Phase 12 — Testing, Security and Deployment
- [x] Full regression pass of Angular pages, backend APIs and database queries (62/62 API checks + 17-page browser sweep, zero console errors).
- [x] Registration/login/authorization + all booking/store/admin flows re-tested.
- [x] Double-booking prevention, cancellation, checkout and inventory re-tested (true-concurrency race test: one 201 + one 409).
- [x] Input validation and parameterized SQL audit (every user value goes through `$n` parameters; dynamic WHERE/ORDER BY built from whitelisted maps only).
- [x] Passwords, private routes, environment variables and uploads security review (bcrypt; `toPublicUser` strips password hashes; JWT + role guards on all private routes; upload type/size validation; `.env` never committed).
- [x] Helmet, CORS and rate limiting configuration review (helmet headers verified live; CORS origin-restricted; global 200 req/15 min + stricter auth limiter).
- [x] Safe error response audit (no stack traces; production returns generic 500; all errors use the JSON envelope).
- [x] Production frontend and backend builds (`ng build` + `tsc`; both verified).
- [x] Production environment and PostgreSQL configuration verified locally: the compiled API boots with `NODE_ENV=production`, requires a >=32-char `JWT_SECRET`, and **refuses to start with placeholder Razorpay keys** (startup guard tested).
- [ ] Deploy frontend and backend; configure production CORS — **pending** (needs hosting accounts; step-by-step guide added to the README).
- [ ] Test live APIs and complete application — pending (after deployment).
- [x] Update README with deployment details.

## Frontend UI/UX Modernization & Mockup Alignment
- [x] Charcoal Black (`#171717`), Forest Green (`#06110C`), Crimson Red (`#A31C18`) brand color system.
- [x] Oswald uppercase athletic headings and Inter body typography across all components.
- [x] Brand navbar matching mockup: crown in red circle, active red bottom border, dropdown chevrons, search toggle, cart badge counter, and solid red pill login button.
- [x] Hero section matching exact mockup layout: floodlit stadium background, batsman in RSX jersey with "RSX" bat on right, "RULE THE GAME. OWN THE ARENA." heading, and dual CTA buttons.
- [x] Dual promo service banners: "CRICKET TURF BOOKING" and "SPORTS EQUIPMENT STORE" with thumbnail images and red slashes.
- [x] Side-by-side featured section: 3 featured turf cards with ratings, city, availability, and "Book Now →" button; 6 featured sports products with cutouts, price, and "Add to Cart" button.
- [x] Full-width "WHY CHOOSE ROYAL STRIKE-X ?" textured strip with crowd silhouette and 4 red circular pillars (Trophy, Shield, Headset, Star).
- [x] Matching footer with crown logo, quick links, social media circle icons, and direct contact details.
- [x] All interactive buttons and links navigate seamlessly to their respective target pages.
- [x] Every secondary page (`/turfs`, `/turfs/:id`, `/store`, `/store/products`, `/store/products/:slug`, `/cart`, `/checkout`, `/account/bookings`, `/account/orders`, `/account/profile`, `/auth/login`, `/auth/register`) inherits the identical dark arena stadium design system.
- [x] Production build passes cleanly with 0 errors (`npm run build`).
- [x] Unit test suite passes cleanly (`npm test`).

## Code Readability, Documentation & Architecture Review
- [x] Complete Code Readability, Clean Code & File Organization: audited all source files for clean formatting, proper indentation, and consistent naming.
- [x] Code comments added to complex logic, database transactions, concurrency safeguards, dynamic fallback synchronization, and API integration paths.
- [x] Unused imports and dead code safely removed; confirmed zero rogue `console.log` statements.
- [x] Strict preservation of all business logic, database queries, and API contracts.
- [x] File-by-File Code Documentation (`docs/file-by-file-code-documentation.md`) detailing every frontend and backend source file with exact paths, purposes, dependencies, callers, API/DB connections, and beginner-friendly examples.
- [x] Clean Code and Project Organization Presentation (`docs/clean-code-presentation.md`) covering architectural structure, readability improvements, separation of concerns, component communication, API flow, database transactions, quality assurance, and before-and-after case studies.
- [x] Verification: backend typecheck clean, frontend typecheck clean, unit tests 2/2 passed, frontend production build clean, backend build clean.

## Authentic Cricket Equipment & Turf Catalogue Upgrade
- [x] Real Cricket Equipment Brands integrated (MRF, CEAT, SG, SS / TON, DSC, Kookaburra, Gray-Nicolls, GM, Shrey, Masuri, Moonwalkr, New Balance, Adidas, Puma, COSCO, Nivia, Dukes, BDM, BAS, SF).
- [x] 12 Official Equipment Categories implemented (`cricket-bats`, `cricket-balls`, `batting-pads`, `batting-gloves`, `cricket-helmets`, `wicketkeeping`, `cricket-kits`, `kit-bags`, `cricket-shoes`, `protective-equipment`, `cricket-accessories`, `training-equipment`).
- [x] 33 Verified Product Models with genuine technical specifications, verified prices, discounts, and high-resolution photographs (`src/app/data/products.ts`).
- [x] 20 Authentic Cricket Turf Listings across 8 metropolitan cities with real facilities, floodlights, pitch types, and hourly rates (`src/app/data/turfs.ts`).
- [x] Structured product image directories organized by category and brand under `public/images/products/` with clean local fallbacks.
- [x] Product card upgrade: brand tags, verified discount badges, actual model names, stock status, and direct "Add to Cart" action.
- [x] Product detail page upgrade: verified technical specifications table, model information, strike-through discount pricing, and responsive image galleries.
- [x] Store catalog filters upgrade: multi-brand quick filter pills, category selectors, min/max price filters, in-stock toggle, and multi-field search.
- [x] Frontend-only implementation adhering strictly to existing API models, routes, auth, and database integrity.

Bug found and fixed during Phase 12:

- The `shipped -> delivered` transition returned 409 with a misleading
  "not been paid yet" message (the guard required `confirmed` for both
  `shipped` and `delivered`). The guard now allows `delivered` only from
  `shipped` (correct lifecycle: pending -> confirmed -> shipped -> delivered),
  verified by the regression suite.
