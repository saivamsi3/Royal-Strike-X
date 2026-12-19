# ROYAL STRIKE-X — Code Guide

A plain-language map of the whole project: what every folder does, how a
request travels through the app, and where to start reading. Read this once
and the codebase should feel familiar.

## The big picture

Three separate layers, each with one job:

```text
┌────────────────────────────────────────────────────────────┐
│  FRONTEND (Angular, repo root: src/)                       │
│  What the user sees and clicks. Talks ONLY to /api.        │
└──────────────┬─────────────────────────────────────────────┘
               │  HTTP requests (JSON) via the dev proxy
┌──────────────▼─────────────────────────────────────────────┐
│  BACKEND (Node + Express, backend/src/)                    │
│  The bouncer + the brain. Checks who you are, validates    │
│  everything, does all math (prices, totals, discounts).    │
└──────────────┬─────────────────────────────────────────────┘
               │  Parameterized SQL (pg)
┌──────────────▼─────────────────────────────────────────────┐
│  DATABASE (PostgreSQL, database/migrations/ + seeds/)      │
│  The only place the truth lives. Constraints protect it.   │
└────────────────────────────────────────────────────────────┘
```

**Golden rule of this codebase:** the browser never decides anything.
Prices, totals, stock counts, roles and slot availability are always
re-checked on the server. Client-sent numbers are treated as suggestions,
never as facts.

## Folder map

### Root (`src/` — Angular frontend)

| Folder | What it is |
|---|---|
| `src/app/core/` | App-wide plumbing used by every page: HTTP services, auth guard, interceptors, constants |
| `src/app/core/services/` | One TypeScript file per API area (e.g. `booking.service.ts` calls `/api/bookings`). Pages never call HTTP directly — they call these |
| `src/app/core/guards/` | Route bouncers: can you open `/admin` without being an admin? No — redirected |
| `src/app/core/interceptors/` | Helpers attached to every HTTP call: `auth.interceptor` adds your JWT; `error.interceptor` normalizes errors |
| `src/app/features/` | One folder per page group (`turf/`, `store/`, `cart/`, `checkout/`, `orders/`, `account/`, `admin/`, `auth/`). Each page = one `.ts` (logic) + one `.html` (markup) |
| `src/app/layouts/` | Page shells: `main-layout` (navbar + footer), `admin-layout` (sidebar), `auth-layout` (centered card) |
| `src/app/shared/components/` | Reusable building blocks: Card, Button, Loading, StarRating, ReviewSection, cards for turfs/products |
| `src/app/shared/models/` | TypeScript interfaces matching the API's JSON shapes |
| `src/styles.css` | Tailwind v4 theme + brand colors |

### `backend/src/` (Express API)

Read the folder names as a production line — a request flows through them in
this order:

| Folder | Role | Example |
|---|---|---|
| `routes/` | The reception desk: URL → which controller function | `POST /api/bookings` → `bookingController.create` |
| `middleware/` | The bouncer: checks the JWT and the role before the controller runs | `requireAuth`, `requireRole("admin")` |
| `controllers/` | The translator: pulls data out of the request, calls a service, wraps the answer in JSON | `create` in `booking.controller.ts` |
| `validators/` | The quality check: every incoming field is type/shape/length-checked here | `validateBookingPayload` |
| `services/` | The brain: business rules, emails, invoices, payment verification | `createBookingForUser` |
| `database/` (`*.repository.ts`) | The hands: all SQL lives here, always parameterized | `bookingRepository.createBooking` |
| `config/` | `env.ts` reads `.env` (and refuses bad production settings); `database.ts` opens the pg pool |
| `utils/` | Shared tools: `api-error.ts` (typed errors), `jwt.ts`, `upload.ts` (multer image rules) |

### `database/` (PostgreSQL assets)

| Folder/file | What it is |
|---|---|
| `migrations/` | Numbered SQL files that build/upgrade the schema; `npm run migrate` tracks what was applied |
| `seeds/001_dev_seed.sql` | Demo data for development only — demo logins, turfs, products, slots |
| `schema/README.md` | A diagram + table-by-table summary of the database |

### Docs

`plan.md` (what to build) · `architecture.md` (approved stack) · `design.md`
(colors/components) · `docs/` (roadmap, checklist, API contract, this guide).

## How one request travels (booking example)

```text
Browser clicks "Book" (turf-detail.ts)
  → BookingService.create()          (src/app/core/services/booking.service.ts)
  → POST /api/bookings { slotId }
  → auth.interceptor adds "Authorization: Bearer <jwt>"
  → booking.routes.ts                (requires auth)
  → auth.middleware                  (decodes the JWT, attaches req.user)
  → booking.controller.create        (extracts + wraps)
  → booking.validators               (slotId is a positive integer?)
  → booking.service.createBookingForUser
  → booking.repository.createBooking (one SQL transaction:
        lock slot → re-check price & availability → insert → free slot guard)
  → 201 { success: true, data: { booking } }
  → UI shows "Booking confirmed. Your reference is RSX-..."
```

Every endpoint follows the same path. If you understand this one, you can read
any of them.

## The four clever bits (worth reading first)

1. **Double-booking prevention** — `booking.repository.ts`:
   a database partial-unique-index (`slot_id` WHERE `status='confirmed'`)
   means even if two people click at the same millisecond, PostgreSQL itself
   rejects the second insert. The code also re-checks inside a transaction.

2. **The checkout transaction** — `order.repository.ts`
   (`createOrderFromCart`): one atomic block that locks each product row,
   re-reads the real price, re-checks stock, consumes the coupon, decrements
   stock, creates the order with price snapshots and clears the cart.
   Either all of it happens, or none of it does.

3. **Payment verification** — `payment.service.ts` (`verifyPayment`):
   the order is created as `pending`; only a verified payment signature
   (HMAC-SHA256 from the gateway secret, timing-safe compare) flips it to
   `confirmed`. Local dev sessions (`local_*`) skip the gateway while keys
   are placeholders — production refuses placeholder keys, so that branch
   can never run with real credentials.

4. **Role safety** — `auth.middleware.ts` + `auth.guard.ts`: the JWT is
   checked on every private API call; `requireRole("admin")` guards every
   `/api/admin/*` route; the frontend guard is only for UX, the server is
   the real gate.

## Conventions (keep these consistent)

- **Response envelope:** every endpoint returns
  `{ success: true, data: ..., message?: ... }` or
  `{ success: false, message: ... }`.
- **Errors:** throw `ApiError.badRequest/notFound/conflict/forbidden(...)` —
  the central `error-handler.ts` turns them into the right HTTP status.
  Never leak stack traces or SQL.
- **Money:** `NUMERIC(10,2)` in the DB; always recomputed server-side.
- **References:** bookings `RSX-YYMMDD-XXXX`, orders `RSXO-YYMMDD-XXXX`.
- **Naming:** backend files are `area.repository.ts` / `area.service.ts` /
  `area.controller.ts` / `area.routes.ts`; frontend pages are
  `page-name/page-name.ts` + `.html`; one service per API area.
- **Angular style:** standalone components, signals for state
  (`signal()`, `computed()`), `inject()` over constructor injection,
  OnPush change detection, Reactive Forms for forms.

## Start reading here (in this order)

1. `backend/src/app.ts` — every mount point; you can see the whole API surface
2. `backend/src/routes/booking.routes.ts` + `booking.controller.ts` — the
   cleanest full example of the production line
3. `backend/src/database/booking.repository.ts` — how SQL + transactions work
4. `src/app/app.routes.ts` — every frontend page and its guard
5. `src/app/features/turf/turf-detail/turf-detail.ts` — a complete page
   (signals, services, slot grid)
6. `src/app/core/services/api.service.ts` — the single HTTP client everything
   else reuses

## How to do common things

**Add an API endpoint:** validator (if new input) → service function →
controller handler → route line → `app.ts` mount if it's a new area →
update `docs/api-documentation.md`.

**Add a frontend page:** component folder under `features/` → service method
in the matching `core/services/*.service.ts` → route in `app.routes.ts` →
navbar/sidebar link if needed.

**Change the database:** new numbered migration file in
`database/migrations/` (never edit an applied one) → `npm run migrate`.

**Test your change:** backend `npm run typecheck` + restart dev; frontend
`npm run build`; then exercise the flow in the browser at
`http://localhost:4200`.

## Dev commands cheat sheet

```powershell
# Terminal 1 — API on http://localhost:5000
cd backend ; npm run dev

# Terminal 2 — App on http://localhost:4200 (proxies /api to :5000)
npm start

# Checks
cd backend ; npm run typecheck    # TypeScript sanity for the API
npm run build                     # production build (frontend, repo root)
npm test                          # frontend unit tests
```

Demo logins (development seed only): `admin@royalstrihex.dev` / `Admin@123`
and `customer@royalstrihex.dev` / `Customer@123`.
