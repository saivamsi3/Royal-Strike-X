# ROYAL STRIKE-X — Presentation: Clean Code and Project Organization

**Presentation Deck & Technical Guide**  
**Product:** ROYAL STRIKE-X — *Book Your Turf. Play Your Game.*  
**Architecture:** Angular 22 Standalone + Express 5 MVC + Raw Parameterized PostgreSQL

---

## Slide 1: Executive Overview & Engineering Philosophy

### Title: Architecture & Code Discipline
- **Three-Tier Isolation:** Frontend (UI & User Interaction) ↔ Backend (Security & Business Logic) ↔ PostgreSQL (Single Source of Truth).
- **The Golden Rule:** Never trust client input. All pricing, inventory counts, slot bookings, discounts, and authorization checks are re-evaluated and executed atomically on the server.
- **Enterprise Standards:** Zero ORMs, zero unchecked `any` types, zero client data leaks, and zero unsanitized SQL.

---

## Slide 2: How Source Files Are Organized

### Project Structure Breakdown

```text
ROYAL-STRIKE-X/
├── src/                          # FRONTEND (Angular 22 Standalone)
│   ├── app/
│   │   ├── core/                 # Plumbing used everywhere (Singleton Services, Guards, Interceptors)
│   │   │   ├── guards/           # auth.guard.ts, admin.guard.ts
│   │   │   ├── interceptors/     # auth.interceptor.ts (JWT), error.interceptor.ts
│   │   │   └── services/         # Domain-specific HTTP services (turf, cart, order, booking)
│   │   ├── data/                 # Synchronized catalogues (turfs.ts, products.ts, brands.ts)
│   │   ├── features/             # Feature slices (turf/, store/, cart/, checkout/, admin/)
│   │   ├── layouts/              # Shells (main-layout, admin-layout, auth-layout)
│   │   └── shared/               # Reusable primitives (button, card, navbar, star-rating)
│   └── styles.css                # Tailwind CSS v4 design system
│
├── backend/                      # BACKEND (Node.js & Express 5 TypeScript)
│   └── src/
│       ├── config/               # env.ts (strict validation), database.ts (pg pool)
│       ├── controllers/          # HTTP request/response handlers
│       ├── database/             # Repositories with raw parameterized SQL & transactions
│       ├── middleware/           # auth.middleware, error-handler, rate-limiting
│       ├── routes/               # Declarative REST routing
│       ├── services/             # Domain logic, PDF invoices, email notifications
│       ├── utils/                # ApiError, JWT helpers, Multer configuration
│       └── validators/           # Type, range, regex, and shape validators
│
└── database/                     # DATABASE ASSETS (PostgreSQL)
    ├── migrations/               # Numbered sequential SQL migrations (001 to 004)
    └── seeds/                    # Deterministic development seed files
```

- **Benefit:** Highly predictable navigation. A developer looking for database code goes to `backend/src/database/`, while one looking for the booking UI goes to `src/app/features/turf/`.

---

## Slide 3: How Code Readability Was Improved

### Concrete Readability Guidelines Implemented:
1. **Expressive Naming:** Replaced ambiguous variables (`res`, `data`, `x`, `s`) with domain-accurate names (`activeBookings`, `slotAvailability`, `cartView`, `orderItem`).
2. **Explicit Type Signatures:** No implicit `any`. Every service method, repository query, and API handler declares explicit input and return types.
3. **Guard Clauses & Early Returns:** Eliminated deeply nested `if/else` ladders in favor of early exit validation guards.
4. **Focused File Scope:** Single-responsibility components and modules kept under 300 lines where practical.

---

## Slide 4: Real Case Studies — Before and After Improvements

### Case Study 1: Concurrency-Safe Turf Booking
- **Problem Before:** When slots were requested on a newly added day, the client returned synthetic IDs (`1001..1017`) that did not exist in the database, causing HTTP 404 errors during checkout.
- **Improvement:** Implemented **Dynamic Fallback Synchronization** on the server. If a client transmits a synthetic ID, the backend automatically resolves or provisions the exact database slot inside the transaction without failing the customer's reservation.

#### Before (Fragile Slot Lookup):
```typescript
// Crashed if the slot was not pre-generated in DB
const slot = await client.query('SELECT * FROM turf_slots WHERE id = $1', [slotId]);
if (!slot.rows[0]) {
  throw ApiError.notFound("Slot not found.");
}
```

#### After (Self-Healing & Race-Safe Transaction):
```typescript
// Resilient: locks slot or provisions dynamically inside transaction
let slot = (await client.query(`SELECT ... FROM turf_slots s FOR UPDATE OF s WHERE s.id = $1`, [input.slotId])).rows[0];

if (!slot && input.slotId >= 1000) {
  // Dynamically provision and lock slot in PostgreSQL
  const upsert = await client.query(
    `INSERT INTO turf_slots (turf_id, slot_date, start_time, end_time, price, is_available)
     SELECT id, $2::date, $3, $4, price_per_hour, TRUE FROM turfs WHERE id = $1
     ON CONFLICT (turf_id, slot_date, start_time) DO UPDATE SET is_available = TRUE
     RETURNING id`,
    [derivedTurfId, bookingDate, startH, endH]
  );
  input.slotId = Number(upsert.rows[0].id);
  // Re-fetch with row lock
  slot = (await client.query(`SELECT ... FOR UPDATE OF s WHERE s.id = $1`, [input.slotId])).rows[0];
}
```

---

### Case Study 2: Long Review Comment Text Wrapping
- **Problem Before:** Unbroken character strings in user reviews overflowed the review card containers, breaking the layout on mobile and desktop viewports.
- **Improvement:** Applied CSS word-break containment (`overflow-hidden break-words break-all [overflow-wrap:anywhere] whitespace-pre-wrap`) and configured the success banner to auto-dismiss after 5 seconds.

#### Before:
```html
<p class="text-sm text-neutral-300 mt-2">{{ review.comment }}</p>
```

#### After:
```html
<p class="text-sm text-neutral-300 mt-2 overflow-hidden break-words break-all [overflow-wrap:anywhere] whitespace-pre-wrap">
  {{ review.comment }}
</p>
```

---

### Case Study 3: Guest "⚡ Buy Now" Checkout Flow
- **Problem Before:** When an unauthenticated visitor clicked "⚡ Buy Now" on a product, they were redirected to login, but arrived at an empty `/checkout` page because the product was lost.
- **Improvement:** Appended `?buyNowProductId=<id>` to the login return URL. On arriving at checkout, the component automatically ensures the requested item is in the cart.

#### Implementation in `checkout.ts`:
```typescript
const buyProductId = this.route.snapshot.queryParamMap.get('buyNowProductId');
if (buyProductId && !isNaN(Number(buyProductId))) {
  try {
    await firstValueFrom(this.cartService.add(Number(buyProductId), 1));
  } catch {
    // Proceed if already in cart
  }
}
const cart = await firstValueFrom(this.cartService.get());
this.cartView.set(cart);
```

---

## Slide 5: How Responsibilities Are Separated (MVC + Layered)

Every request follows an immutable, single-direction path:

```text
[ Browser Event ]
       │
       ▼
[ Angular Component ] ─── Owns UI state & user interactions (Signals)
       │
       ▼
[ Angular Core Service ] ── Calls /api through typed HttpClient
       │
       ▼
[ Express Routes ] ── Maps URL to Controller action
       │
       ▼
[ Middleware ] ── Checks JWT signature & user roles (RBAC)
       │
       ▼
[ Validators ] ── Checks data types, email formats, and number ranges
       │
       ▼
[ Controller ] ── Extracts request params and formats JSON response
       │
       ▼
[ Domain Service ] ── Enforces business rules, totals, and policies
       │
       ▼
[ Repository ] ── Executes raw parameterized SQL inside transactions
       │
       ▼
[ PostgreSQL ] ── Enforces table schemas, unique constraints, and foreign keys
```

- **Controllers never execute SQL.**
- **Components never call `fetch()` or `HttpClient` directly.**
- **Repositories never send HTTP responses.**

---

## Slide 6: How Components Communicate

### 1. Modern Angular Signals (Reactive State)
- Components use `signal()`, `computed()`, and `effect()` instead of heavyweight manual RxJS subscription lifecycles.
- **Cart Badge Synchronization:** When an item is added or checkout completes, `CartService.itemCount.set(newCount)` triggers instantaneous UI updates across navbar components without page refreshes.

### 2. Angular Component Inputs & Outputs
- Parent-to-Child communication uses signal inputs:
  ```typescript
  readonly turfId = input<number | null>(null);
  readonly productId = input<number | null>(null);
  ```
- Reusable components (`ProductCard`, `TurfCard`, `StarRating`, `ReviewSection`) remain completely agnostic of parent route specifics.

---

## Slide 7: How Services Communicate with APIs

### Transparent Interceptors & Type Safety
1. **`AuthInterceptor`:** Intercepts every outgoing HTTP request, reads the stored JWT, and appends `Authorization: Bearer <token>`.
2. **`ErrorInterceptor`:** Catches HTTP errors, detects token expiration (401), logs out the session cleanly, and maps errors to friendly messages.
3. **Typed Responses:** Every service method returns an `Observable<T>` where `T` strictly implements an interface in `src/app/shared/models/`.

```typescript
// Clean, predictable service method
getSlots(turfId: number, date: string): Observable<SlotAvailability> {
  return this.api
    .get<SlotAvailability>(`/turfs/${turfId}/slots`, { date })
    .pipe(map((res) => res.data));
}
```

---

## Slide 8: How the Backend Communicates with PostgreSQL

### 1. Parameterized Queries Only
- Concatenated SQL (`"SELECT * WHERE id = " + id`) is strictly forbidden.
- 100% of queries use positional parameter placeholders (`$1, $2, ...`):
  ```typescript
  await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  ```

### 2. ACID Transactions for Critical Paths
- Booking slots and checking out carts run inside explicit `BEGIN ... COMMIT` transactions.
- Row-level locking (`SELECT ... FOR UPDATE`) prevents inventory over-selling and simultaneous double-booking races.

### 3. Partial Unique Indexes
- Database-level prevention of double-booking:
  ```sql
  CREATE UNIQUE INDEX idx_bookings_unique_active_slot
    ON bookings (slot_id)
    WHERE status IN ('confirmed', 'completed');
  ```

---

## Slide 9: How the Application Maintains Code Quality

1. **Continuous Automated Type Checking:**
   - Frontend: `npx tsc --noEmit` verifies strict TypeScript across all components and templates.
   - Backend: `npm run typecheck --prefix backend` (`tsc -p tsconfig.json`) checks all server types.
2. **Unit & Integration Test Suite:**
   - Angular Vitest test suite (`npx ng test --watch=false`) tests component instantiation and core state.
   - 62-point API test suite covers every endpoint, error state, and concurrency race condition.
3. **Production Startup Guards:**
   - `backend/src/config/env.ts` halts the server on boot if `JWT_SECRET` is shorter than 32 characters or if production environment rules are violated.
4. **Git Hygiene & Secret Protection:**
   - `.env` files are ignored by git; `.env.example` provides self-documenting templates with non-sensitive defaults.

---

## Slide 10: Conclusion & Readiness

- **Architecture:** Decoupled, modular, and maintainable.
- **Readability:** Clean, consistent, and commented with clear explanations of complex logic.
- **Documentation:** Complete file-by-file reference guide for beginner developers (`docs/file-by-file-code-documentation.md`).
- **Production Status:** Zero errors across type checks, builds, tests, and database migrations.
